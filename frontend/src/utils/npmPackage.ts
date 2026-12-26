import { compareVersions } from './libraries';
import type { RatePoint } from './rateHistory';

export type Severity = 'malicious' | 'critical' | 'high' | 'moderate' | 'low' | 'unknown';

export interface Vulnerability {
  id: string;
  summary: string;
  severity: Severity;
  /** Primeira versão corrigida depois da consultada, se já existe. */
  fixed?: string | null;
}

export interface NpmManifest {
  name: string;
  version: string;
  description: string;
  license: string | null;
  deprecated: string | null;
  dependencies: number;
  /** Bytes depois de instalado, sem as dependências. */
  size: number | null;
}

export interface NpmPackage extends NpmManifest {
  /** Downloads por semana; vazio se não deu para consultar. */
  downloads: RatePoint[];
  /** `null` se não deu para consultar. */
  vulnerabilities: Vulnerability[] | null;
}

/** "react", "react@18.2.0", "@types/node" ou o endereço no npmjs.com. */
export function parsePackage(text: string): { name: string; version: string } | null {
  const clean = text
    .trim()
    .replace(/^(npm (i|install|add) |(https?:\/\/)?(www\.)?npmjs\.com\/package\/)/i, '')
    .replace(/\/v\//, '@');
  const match = /^((?:@[a-z\d~-][\w.~-]*\/)?[a-z\d~-][\w.~-]*)(?:@([\w.+-]+))?$/i.exec(clean);
  return match && match[1].length <= 214 ? { name: match[1], version: match[2] ?? 'latest' } : null;
}

export function parseManifest(raw: unknown): NpmManifest {
  const data = (raw ?? {}) as Record<string, unknown>;
  if (typeof data.name !== 'string' || typeof data.version !== 'string') throw new Error('Unexpected package format');
  const license = typeof data.license === 'string' ? data.license : (data.license as { type?: unknown } | undefined)?.type;
  const size = (data.dist as { unpackedSize?: unknown } | undefined)?.unpackedSize;
  return {
    name: data.name,
    version: data.version,
    description: typeof data.description === 'string' ? data.description : '',
    license: typeof license === 'string' ? license : null,
    deprecated: typeof data.deprecated === 'string' && data.deprecated ? data.deprecated : null,
    dependencies: Object.keys((data.dependencies as object | undefined) ?? {}).length,
    size: typeof size === 'number' ? size : null,
  };
}

/** Soma por semana, contando de trás para a frente a partir do último dia com
 * dados: os mais recentes podem ainda estar zerados. */
export function parseDownloads(raw: unknown): RatePoint[] {
  const { downloads } = (raw ?? {}) as { downloads?: { day: string; downloads: number }[] };
  if (!Array.isArray(downloads)) throw new Error('Unexpected downloads format');
  let end = downloads.length;
  while (end > 0 && !downloads[end - 1].downloads) end -= 1;
  const weeks: RatePoint[] = [];
  for (; end >= 7; end -= 7) {
    const week = downloads.slice(end - 7, end);
    weeks.unshift({ date: week[6].day, value: week.reduce((sum, day) => sum + day.downloads, 0) });
  }
  return weeks;
}

const SEVERITIES: Severity[] = ['malicious', 'critical', 'high', 'moderate', 'low', 'unknown'];

type Affected = { package?: { name?: string }; ranges?: { type?: string; events?: { introduced?: string; fixed?: string }[] }[] }[];

function fixedVersion(affected: Affected | undefined, name: string, version: string): string | null {
  const fixes: string[] = [];
  for (const item of affected ?? []) {
    if (item.package?.name?.toLowerCase() !== name.toLowerCase()) continue;
    for (const { type, events } of item.ranges ?? []) {
      if (type === 'GIT') continue;
      let inside = false;
      for (const { introduced, fixed } of events ?? []) {
        if (introduced !== undefined) inside = introduced === '0' || compareVersions(introduced, version) <= 0;
        else if (fixed !== undefined && inside && compareVersions(fixed, version) > 0) {
          fixes.push(fixed);
          inside = false;
        }
      }
    }
  }
  return fixes.sort(compareVersions)[0] ?? null;
}

export function parseVulnerabilities(raw: unknown, name = '', version = ''): Vulnerability[] {
  if (!raw || typeof raw !== 'object') throw new Error('Unexpected vulnerabilities format');
  // Sem falhas conhecidas, a resposta é um objeto vazio.
  const { vulns = [] } = raw as { vulns?: Record<string, unknown>[] };
  const valid = vulns.filter(({ id, withdrawn }) => typeof id === 'string' && !withdrawn);
  const ids = new Set(valid.map(({ id }) => id as string));
  return (
    valid
      // No Python, a mesma falha vem do GitHub (GHSA) e do PyPI (PYSEC).
      .filter(({ id, aliases }) => (id as string).startsWith('GHSA-') || !(aliases as string[] | undefined)?.some((alias) => alias.startsWith('GHSA-') && ids.has(alias)))
      .map((vuln) => {
        const id = vuln.id as string;
        const level = String((vuln.database_specific as { severity?: unknown } | undefined)?.severity).toLowerCase() as Severity;
        return {
          id,
          summary: typeof vuln.summary === 'string' ? vuln.summary : '',
          severity: id.startsWith('MAL-') ? ('malicious' as const) : SEVERITIES.includes(level) ? level : ('unknown' as const),
          fixed: fixedVersion(vuln.affected as Affected | undefined, name, version),
        };
      })
      .sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity))
  );
}

/** Versão que resolve todas as falhas da lista; `null` se alguma não tem
 * correção. */
export function safeVersion(flaws: Vulnerability[]): string | null {
  const fixes = flaws.map(({ fixed }) => fixed ?? null);
  if (fixes.length === 0 || fixes.includes(null)) return null;
  return (fixes as string[]).sort(compareVersions)[fixes.length - 1];
}
