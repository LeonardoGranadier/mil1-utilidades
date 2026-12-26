import type { Vulnerability } from './npmPackage';
import { cleanName } from './libraries';

export interface PythonRelease {
  name: string;
  version: string;
  summary: string;
  license: string | null;
  /** Ex.: ">=3.10" */
  python: string | null;
  dependencies: string[];
  /** Dependências só para recursos opcionais. */
  optional: number;
  /** Bytes do arquivo baixado. */
  size: number | null;
  published: string | null;
  /** Retirada pelo autor. */
  yanked: boolean;
  yankedReason: string;
}

export interface PythonPackage extends PythonRelease {
  vulnerabilities: Vulnerability[] | null;
}

/** "requests", "django==3.2", "pip install flask" ou o endereço no pypi.org. */
export function parsePythonName(text: string): { name: string; version: string } | null {
  const clean = text
    .trim()
    .replace(/^((python3? -m )?pip3? install (-U |--upgrade )?|(https?:\/\/)?pypi\.org\/project\/)/i, '')
    .replace(/\/+$/, '')
    .replace(/\[[^\]]*\]/, '');
  const match = /^([a-z\d](?:[\w.-]*[a-z\d])?)(?:(?:\s*==\s*|@|\/)([\w.+!-]+))?$/i.exec(clean);
  return match && match[1].length <= 214 ? { name: cleanName(match[1], 'PyPI'), version: match[2] ?? '' } : null;
}

export function parsePythonRelease(raw: unknown): PythonRelease {
  const { info, urls } = (raw ?? {}) as { info?: Record<string, unknown>; urls?: Record<string, unknown>[] };
  if (typeof info?.name !== 'string' || typeof info.version !== 'string') throw new Error('Unexpected PyPI response');
  const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null);
  const required = Array.isArray(info.requires_dist) ? info.requires_dist.map(String) : [];
  const needed = required.filter((item) => !/;.*\bextra\s*==/.test(item));
  // Alguns pacotes colam a licença inteira neste campo.
  const written = text(info.license_expression) ?? text(info.license);
  const classifier = (Array.isArray(info.classifiers) ? info.classifiers.map(String) : [])
    .find((item) => item.startsWith('License :: OSI Approved :: '))
    ?.slice('License :: OSI Approved :: '.length);
  const files = Array.isArray(urls) ? urls : [];
  const file = files.find(({ packagetype }) => packagetype === 'bdist_wheel') ?? files[0];
  return {
    name: info.name,
    version: info.version,
    summary: text(info.summary) ?? '',
    license: written && written.length <= 60 && !written.includes('\n') ? written : (classifier ?? null),
    python: text(info.requires_python),
    dependencies: [...new Set(needed.map((item) => /^[\w.-]+/.exec(item)?.[0] ?? item))],
    optional: required.length - needed.length,
    size: typeof file?.size === 'number' ? file.size : null,
    published: text(file?.upload_time_iso_8601),
    yanked: info.yanked === true,
    yankedReason: text(info.yanked_reason) ?? '',
  };
}
