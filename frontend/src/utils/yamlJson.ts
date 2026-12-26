import { dump, load, loadAll } from 'js-yaml';

export type YamlJsonDirection = 'yaml-to-json' | 'json-to-yaml';

export type YamlJsonResult = { ok: true; output: string; roundedNumbers?: true } | { ok: false; error: string };

/** Inteiro grande demais para o JavaScript guardar sem arredondar. */
function hasRoundedNumber(value: unknown, seen = new Set<unknown>()): boolean {
  if (typeof value === 'number') return Number.isInteger(value) && !Number.isSafeInteger(value);
  if (typeof value !== 'object' || value === null || seen.has(value)) return false;
  seen.add(value);
  return Object.values(value).some((item) => hasRoundedNumber(item, seen));
}

/** Um documento vira o próprio valor; vários, separados por `---` (comum em
 * Kubernetes), viram uma lista (ADR-127). */
function loadYaml(input: string): unknown {
  const documents = loadAll(input);
  return documents.length > 1 ? documents : load(input);
}

const yamlLine = (error: unknown) => (error as { mark?: { line?: number } } | null)?.mark?.line;

export function convertYamlJson(input: string, direction: YamlJsonDirection): YamlJsonResult {
  try {
    if (direction === 'yaml-to-json') {
      // `load` retorna `undefined` pra YAML só de comentários/vazio — nesse
      // caso `JSON.stringify` também devolveria `undefined` (não uma
      // string), o que quebraria o contrato de retorno.
      const value = loadYaml(input);
      const json = JSON.stringify(value, null, 2);
      if (json === undefined) {
        return { ok: false, error: 'YAML inválido — não foi possível converter.' };
      }
      return { ok: true, output: json, ...(hasRoundedNumber(value) && { roundedNumbers: true }) };
    }
    const value: unknown = JSON.parse(input);
    return { ok: true, output: dump(value), ...(hasRoundedNumber(value) && { roundedNumbers: true }) };
  } catch (error) {
    const line = direction === 'yaml-to-json' ? yamlLine(error) : undefined;
    if (line !== undefined) return { ok: false, error: `YAML inválido na linha ${line + 1}.` };
    return {
      ok: false,
      error: direction === 'yaml-to-json' ? 'YAML inválido — não foi possível converter.' : 'JSON inválido — não foi possível converter.',
    };
  }
}
