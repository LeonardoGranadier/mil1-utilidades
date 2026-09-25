import { convertYamlJson } from './yamlJson';

describe('convertYamlJson', () => {
  it('converts YAML to pretty-printed JSON', () => {
    const result = convertYamlJson('a: 1\nb:\n  - x\n  - y\n', 'yaml-to-json');
    expect(result).toEqual({ ok: true, output: '{\n  "a": 1,\n  "b": [\n    "x",\n    "y"\n  ]\n}' });
  });

  it('converts JSON to YAML', () => {
    // js-yaml aspeia "y" porque o YAML 1.1 trata y/n/yes/no como booleano —
    // comportamento real da lib, não um erro deste código.
    const result = convertYamlJson('{"a":1,"b":["x","texto"]}', 'json-to-yaml');
    expect(result).toEqual({ ok: true, output: 'a: 1\nb:\n  - x\n  - texto\n' });
  });

  it('returns a friendly error for invalid YAML', () => {
    const result = convertYamlJson('a: [1,2\n', 'yaml-to-json');
    expect(result).toEqual({ ok: false, error: 'YAML inválido — não foi possível converter.' });
  });

  it('returns a friendly error for invalid JSON', () => {
    const result = convertYamlJson('{a: 1}', 'json-to-yaml');
    expect(result).toEqual({ ok: false, error: 'JSON inválido — não foi possível converter.' });
  });

  it('returns a friendly error for a YAML input that is only comments (parses to undefined)', () => {
    const result = convertYamlJson('# só um comentário', 'yaml-to-json');
    expect(result).toEqual({ ok: false, error: 'YAML inválido — não foi possível converter.' });
  });
});
