import { dump, load } from 'js-yaml';

export type YamlJsonDirection = 'yaml-to-json' | 'json-to-yaml';

export type YamlJsonResult = { ok: true; output: string } | { ok: false; error: string };

export function convertYamlJson(input: string, direction: YamlJsonDirection): YamlJsonResult {
  try {
    if (direction === 'yaml-to-json') {
      // `load` retorna `undefined` pra YAML só de comentários/vazio — nesse
      // caso `JSON.stringify` também devolveria `undefined` (não uma
      // string), o que quebraria o contrato de retorno.
      const json = JSON.stringify(load(input), null, 2);
      if (json === undefined) {
        return { ok: false, error: 'YAML inválido — não foi possível converter.' };
      }
      return { ok: true, output: json };
    }
    return { ok: true, output: dump(JSON.parse(input)) };
  } catch {
    return {
      ok: false,
      error: direction === 'yaml-to-json' ? 'YAML inválido — não foi possível converter.' : 'JSON inválido — não foi possível converter.',
    };
  }
}
