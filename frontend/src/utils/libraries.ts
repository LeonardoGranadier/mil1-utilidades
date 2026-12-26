import type { Vulnerability } from './npmPackage';

/** Nomes do OSV; `system` é o nome da mesma origem no deps.dev. */
export const ECOSYSTEMS = {
  Maven: { system: 'maven', label: 'Java / Kotlin (Maven, Gradle)' },
  npm: { system: 'npm', label: 'JavaScript / TypeScript (npm)' },
  PyPI: { system: 'pypi', label: 'Python (PyPI)' },
  Go: { system: 'go', label: 'Go' },
  NuGet: { system: 'nuget', label: 'C# / .NET (NuGet)' },
  'crates.io': { system: 'cargo', label: 'Rust (crates.io)' },
  RubyGems: { system: 'rubygems', label: 'Ruby (RubyGems)' },
} as const;

export type Ecosystem = keyof typeof ECOSYSTEMS;

export interface Library {
  name: string;
  version: string;
}

export interface LibraryList {
  ecosystem: Ecosystem;
  libraries: Library[];
  /** Citadas sem uma versão que dê para conferir. */
  withoutVersion: string[];
}

export const MAX_LIBRARIES = 300;

const PRERELEASE = /(alpha|beta|snapshot|preview|canary|nightly|next|dev|pre|rc|cr)|\d(a|b)\d|[-.]m\d/i;
export const isPrerelease = (version: string) => PRERELEASE.test(version);

/** Compara versões pelos números; uma versão de teste vem antes da final. */
export function compareVersions(a: string, b: string): number {
  const numbers = (version: string) => (/^v?(\d+(?:\.\d+)*)/.exec(version)?.[1] ?? '0').split('.').map(Number);
  const [left, right] = [numbers(a), numbers(b)];
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0);
    if (difference !== 0) return difference;
  }
  if (isPrerelease(a) !== isPrerelease(b)) return isPrerelease(a) ? -1 : 1;
  return isPrerelease(a) ? a.localeCompare(b, 'en', { numeric: true }) : 0;
}

/** Nomes do PyPI não diferenciam maiúsculas nem "-", "_" e ".". */
export const cleanName = (name: string, ecosystem: Ecosystem) =>
  ecosystem === 'PyPI' ? name.toLowerCase().replace(/[-_.]+/g, '-') : name;

export function isLibraryName(name: string, ecosystem: Ecosystem): boolean {
  if (name.length > 214) return false;
  if (ecosystem === 'Maven') return /^[\w.-]+:[\w.-]+$/.test(name);
  if (ecosystem === 'npm') return /^(@[\w.~-]+\/)?[\w.~-]+$/.test(name);
  if (ecosystem === 'Go') return /^[\w.~-]+(\/[\w.~-]+)+$/.test(name);
  return /^\w[\w.-]*$/.test(name);
}

type Found = [name: string, version: string | null];

function readPom(text: string): Found[] | null {
  // Vários blocos soltos também servem, então tudo entra em uma raiz só.
  const document = new DOMParser().parseFromString(`<r>${text.replace(/<\?xml[^>]*\?>/, '')}</r>`, 'application/xml');
  if (document.getElementsByTagName('parsererror').length > 0) return null;
  const all = (tag: string) => [...document.getElementsByTagNameNS('*', tag)];
  const child = (element: Element, tag: string) =>
    [...element.children].find(({ localName }) => localName === tag)?.textContent?.trim() ?? '';

  const project = all('project')[0];
  const parent = all('parent')[0];
  const properties = new Map(all('properties').flatMap((block) => [...block.children].map((item) => [item.localName, item.textContent?.trim() ?? ''])));
  const ownVersion = (project && child(project, 'version')) || (parent && child(parent, 'version'));
  if (ownVersion) properties.set('project.version', ownVersion);
  const resolve = (value: string) => {
    let result = value;
    // Uma propriedade pode apontar para outra; o limite evita um ciclo.
    for (let step = 0; step < 5 && result.includes('${'); step += 1) {
      result = result.replace(/\$\{([^}]+)\}/g, (whole, name: string) => properties.get(name) ?? whole);
    }
    return result;
  };

  return [...all('parent'), ...all('dependency')].map((item) => {
    const version = resolve(child(item, 'version'));
    return [`${resolve(child(item, 'groupId'))}:${resolve(child(item, 'artifactId'))}`, /^\d/.test(version) ? version : null];
  });
}

/** `package.json` ou `package-lock.json`. */
function readNpmJson(text: string): Found[] | null {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
  const versionOf = (value: unknown) => {
    const raw = typeof value === 'string' ? value : (value as { version?: unknown } | null)?.version;
    return /^[\^~>=v\s]*(\d+\.\d+\.\d+[\w.+-]*)/.exec(String(raw ?? ''))?.[1] ?? null;
  };
  if (data.packages && typeof data.packages === 'object') {
    return Object.entries(data.packages)
      .filter(([path]) => path.includes('node_modules/'))
      .map(([path, value]) => [path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length), versionOf(value)]);
  }
  return ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'].flatMap((field) =>
    Object.entries((data[field] as object | undefined) ?? {}).map(([name, value]): Found => [name, versionOf(value)]),
  );
}

const VERSION = 'v?(\\d[\\w.+-]*)';
const MAVEN_LISTING = /([\w.-]+:[\w.-]+):(?:jar|war|ear|pom|aar|zip|test-jar|bundle)(?::[\w.-]+)?:(\d[\w.+-]*):(?:compile|runtime|test|provided|system|import)\b/;
const GRADLE = /["']([\w-]+(?:\.[\w-]+)*:[\w.-]+)(?::([^"':@]+))?(?:[:@][^"']*)?["']/;

function readLine(raw: string, ecosystem: Ecosystem): Found | null {
  const line = raw.replace(/(^|\s)(#|\/\/).*$/, '').trim();
  if (!line) return null;
  const match = (pattern: string): Found | null => {
    const found = new RegExp(`^${pattern}`).exec(line);
    return found && [found[1], found[2] ?? null];
  };
  switch (ecosystem) {
    case 'Maven': {
      const listed = MAVEN_LISTING.exec(line) ?? GRADLE.exec(line);
      if (listed) return [listed[1], /^\d/.test(listed[2] ?? '') ? listed[2] : null];
      return match(`([\\w.-]+:[\\w.-]+)(?:[:@\\s]+${VERSION})?$`);
    }
    case 'PyPI':
      return match(`([A-Za-z\\d][\\w.-]*)(?:\\[[^\\]]*\\])?\\s*(?:(?:===?|~=|>=|@|\\s)\\s*${VERSION}|$|[<>!;])`);
    case 'Go':
      return match(`(?:require\\s+)?([\\w.~-]+(?:/[\\w.~-]+)+)(?:[@\\s]+${VERSION})?$`);
    case 'crates.io': {
      if (/^(version|edition|rust-version|name)\s*=/.test(line)) return null;
      return match(`([\\w-]+)\\s*=\\s*(?:\\{.*?version\\s*=\\s*)?["'][\\^~=\\s]*${VERSION}`) ?? match(`([\\w-]+)(?:[@\\s]+${VERSION})?$`);
    }
    case 'RubyGems':
      return (
        match(`gem\\s+["']([\\w.-]+)["'](?:\\s*,\\s*["'][~>=\\s]*${VERSION}["'])?`) ??
        match(`([\\w.-]+)(?:(?:[@\\s]|\\s*\\()+[~>=\\s]*${VERSION}\\)?)?$`)
      );
    default:
      return match(`(@?[\\w.~-]+(?:/[\\w.~-]+)?)(?:[@\\s]+${VERSION})?$`);
  }
}

/** Lê uma lista ou um arquivo de dependências. Só nomes e versões saem daqui.
 * `null` se nada foi reconhecido. */
export function parseLibraryList(text: string, chosen: Ecosystem): LibraryList | null {
  const clean = text.trim();
  let ecosystem = chosen;
  let found: Found[] | null;
  if (clean.startsWith('{')) {
    ecosystem = 'npm';
    found = readNpmJson(clean);
  } else if (/<PackageReference\s/i.test(clean)) {
    ecosystem = 'NuGet';
    found = [...clean.matchAll(/<PackageReference\s[^>]*?Include="([^"]+)"(?:[^>]*?Version="([^"]+)")?/gi)].map(([, name, version]) => [
      name,
      /^\d/.test(version ?? '') ? version : null,
    ]);
  } else if (/<(dependency|parent)>/.test(clean)) {
    ecosystem = 'Maven';
    found = readPom(clean);
  } else {
    if (MAVEN_LISTING.test(clean)) ecosystem = 'Maven';
    found = clean.split(/\r?\n/).flatMap((line) => {
      const item = readLine(line, ecosystem);
      return item ? [item] : [];
    });
  }

  const libraries = new Map<string, Library>();
  const named = new Set<string>();
  const withoutVersion = new Set<string>();
  for (const [rawName, version] of found ?? []) {
    const name = cleanName(rawName, ecosystem);
    if (!isLibraryName(name, ecosystem)) continue;
    if (version) {
      libraries.set(`${name} ${version}`, { name, version });
      named.add(name);
    } else withoutVersion.add(name);
  }
  for (const name of named) withoutVersion.delete(name);
  if (libraries.size + withoutVersion.size === 0) return null;
  return { ecosystem, libraries: [...libraries.values()], withoutVersion: [...withoutVersion] };
}

/** Nomes separados por vírgula, linha ou espaço; `null` se não forem de 2 a 4. */
export function parseNames(text: string, ecosystem: Ecosystem): string[] | null {
  const names = [...new Set(text.split(/[\s,;]+/).filter((word) => word && !/^(vs\.?|x|e|and)$/i.test(word)).map((name) => cleanName(name, ecosystem)))];
  return names.length >= 2 && names.length <= 4 && names.every((name) => isLibraryName(name, ecosystem)) ? names : null;
}

export interface VersionInfo {
  version: string;
  published: string | null;
}

export interface VersionHistory {
  current: VersionInfo;
  first: string | null;
  count: number;
}

/** A versão atual é a final mais nova: o deps.dev às vezes aponta uma beta. */
export function parseVersions(raw: unknown): VersionHistory {
  const versions = (raw as { versions?: { versionKey?: { version?: string }; publishedAt?: string; isDefault?: boolean }[] } | null)?.versions;
  if (!Array.isArray(versions) || versions.length === 0) throw new Error('Unexpected versions response');
  const all = versions.flatMap(({ versionKey, publishedAt, isDefault }) =>
    versionKey?.version ? [{ version: versionKey.version, published: publishedAt ?? null, isDefault: isDefault === true }] : [],
  );
  const stable = all.filter(({ version }) => !isPrerelease(version));
  const pool = stable.length > 0 ? stable : all;
  const current = pool.find(({ isDefault }) => isDefault) ?? pool.reduce((best, item) => (compareVersions(item.version, best.version) > 0 ? item : best));
  const dates = all.flatMap(({ published }) => published ?? []).sort();
  return { current: { version: current.version, published: current.published }, first: dates[0] ?? null, count: all.length };
}

export interface VersionDetails {
  licenses: string[];
  /** "github.com/dono/projeto" */
  project: string | null;
}

export function parseVersionDetails(raw: unknown): VersionDetails {
  const data = (raw ?? {}) as { licenses?: string[]; relatedProjects?: { projectKey?: { id?: string }; relationType?: string }[] };
  const project = data.relatedProjects?.find(({ relationType }) => relationType === 'SOURCE_REPO')?.projectKey?.id;
  return {
    licenses: (data.licenses ?? []).filter((license) => license !== 'non-standard'),
    project: project && /^github\.com\/[\w.-]+\/[\w.-]+$/.test(project) ? project : null,
  };
}

export interface LibrarySummary extends VersionHistory, VersionDetails {
  name: string;
  stars: number | null;
  openIssues: number | null;
  /** Dependências diretas; só npm e PyPI informam. */
  dependencies: number | null;
  /** Só o npm publica de um jeito que o navegador consegue ler. */
  weeklyDownloads: number | null;
  /** Falhas da versão atual; `null` se não deu para consultar. */
  flaws: number | null;
}

export interface LibraryCheck extends Library {
  /** `null`: há falhas, mas os detalhes não chegaram. */
  flaws: Vulnerability[] | null;
  /** `null`: não deu para confirmar que a versão existe. */
  exists: boolean | null;
}
