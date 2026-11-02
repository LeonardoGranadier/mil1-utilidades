import { formatJson } from './formatJson';

describe('formatJson', () => {
  it('pretty-prints valid JSON with 2-space indent by default', () => {
    const result = formatJson('{"b":2,"a":1}');
    expect(result).toEqual({ ok: true, output: '{\n  "b": 2,\n  "a": 1\n}' });
  });

  it('minifies valid JSON', () => {
    const result = formatJson('{\n  "a": 1,\n  "b": [1, 2, 3]\n}', 'minify');
    expect(result).toEqual({ ok: true, output: '{"a":1,"b":[1,2,3]}' });
  });

  it('returns an error for invalid JSON instead of throwing', () => {
    const result = formatJson('{a: 1}');
    expect(result.ok).toBe(false);
    expect((result as { ok: false; error: string }).error).toBeTruthy();
  });
});

// ADR-089: formatar passava por JSON.parse + JSON.stringify e mudava os
// dados sem avisar — número grande arredondado, "1.10" virando 1.1 e chave
// repetida sumindo. Agora reindenta o texto original, só validando com parse.
describe('formatJson keeps the original values', () => {
  it.each([
    ['{"id": 12345678901234567890}', '{"id":12345678901234567890}'],
    ['{"preco": 1.10, "x": 1e2, "y": -0}', '{"preco":1.10,"x":1e2,"y":-0}'],
    ['{"a": 1, "a": 2}', '{"a":1,"a":2}'],
    ['{"s": "\\u00e9 \\"aspas\\" { [ , :"}', '{"s":"\\u00e9 \\"aspas\\" { [ , :"}'],
    ['  [ 1 ,\n 2 ]  ', '[1,2]'],
    ['"só texto"', '"só texto"'],
  ])('minifies %s without changing values', (input, expected) => {
    expect(formatJson(input, 'minify')).toEqual({ ok: true, output: expected });
  });

  it('pretty-prints without changing values, keeping empty {} and []', () => {
    expect(formatJson('{"id":12345678901234567890,"a":{},"b":[],"c":[1,{"d":1.0}]}')).toEqual({
      ok: true,
      output: '{\n  "id": 12345678901234567890,\n  "a": {},\n  "b": [],\n  "c": [\n    1,\n    {\n      "d": 1.0\n    }\n  ]\n}',
    });
  });

  it('matches JSON.stringify on ordinary JSON', () => {
    const input = '{"nome":"Ana","idade":30,"tags":["a","b"],"ativo":true,"nada":null,"sub":{"x":[{"y":2}]}}';
    expect(formatJson(input)).toEqual({ ok: true, output: JSON.stringify(JSON.parse(input), null, 2) });
  });

  it('says it is invalid JSON in Portuguese', () => {
    const result = formatJson('{"a": 1,}');
    expect(result.ok).toBe(false);
    expect((result as { ok: false; error: string }).error).toMatch(/^JSON inválido: /);
  });
});

describe('formatJson on random JSON', () => {
  // Gerador com semente fixa: o mesmo conjunto em toda execução.
  let seed = 42;
  const random = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const pick = <T,>(items: T[]) => items[Math.floor(random() * items.length)];
  const value = (depth: number): unknown => {
    const kind = depth > 3 ? pick(['s', 'n', 'b']) : pick(['s', 'n', 'b', 'o', 'a', 'z']);
    if (kind === 's') return pick(['', 'a', 'á "aspas" \\ /', '{[,:]}', '\n\t', '😀']);
    if (kind === 'n') return pick([0, -1, 3.5, 1e21, 123456]);
    if (kind === 'b') return random() > 0.5;
    if (kind === 'z') return null;
    const size = Math.floor(random() * 4);
    if (kind === 'a') return Array.from({ length: size }, () => value(depth + 1));
    return Object.fromEntries(Array.from({ length: size }, (_, i) => [`k${i}${pick(['', ' x', '"'])}`, value(depth + 1)]));
  };

  it('matches JSON.stringify for 300 random documents, in both modes', () => {
    for (let i = 0; i < 300; i++) {
      const doc = value(0);
      const spaced = JSON.stringify(doc, null, 3);
      expect(formatJson(spaced)).toEqual({ ok: true, output: JSON.stringify(doc, null, 2) });
      expect(formatJson(spaced, 'minify')).toEqual({ ok: true, output: JSON.stringify(doc) });
    }
  });
});
