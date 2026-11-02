import { csvToJson, jsonToCsv } from './jsonCsv';

describe('jsonToCsv', () => {
  it('converts an array of flat objects to CSV with a union header', () => {
    const result = jsonToCsv('[{"nome":"Ana","idade":30},{"nome":"Bia","cidade":"SP"}]');
    expect(result).toEqual({
      ok: true,
      output: 'nome,idade,cidade\nAna,30,\nBia,,SP',
    });
  });

  it('quotes fields containing commas, quotes, or newlines', () => {
    const result = jsonToCsv('[{"texto":"a, b","aspas":"disse \\"oi\\""}]');
    expect(result).toEqual({ ok: true, output: 'texto,aspas\n"a, b","disse ""oi"""' });
  });

  it('rejects non-array input', () => {
    const result = jsonToCsv('{"a":1}');
    expect(result.ok).toBe(false);
  });

  it('rejects an array with non-object items', () => {
    const result = jsonToCsv('[1, 2, 3]');
    expect(result.ok).toBe(false);
  });

  it('returns an error for invalid JSON', () => {
    const result = jsonToCsv('not json');
    expect(result.ok).toBe(false);
  });
});

describe('csvToJson', () => {
  it('converts CSV with a header row into an array of objects', () => {
    const result = csvToJson('nome,idade\nAna,30\nBia,25');
    expect(result).toEqual({
      ok: true,
      output: JSON.stringify([{ nome: 'Ana', idade: '30' }, { nome: 'Bia', idade: '25' }], null, 2),
    });
  });

  it('handles quoted fields with embedded commas and escaped quotes', () => {
    const result = csvToJson('texto,aspas\n"a, b","disse ""oi"""');
    expect(result).toEqual({
      ok: true,
      output: JSON.stringify([{ texto: 'a, b', aspas: 'disse "oi"' }], null, 2),
    });
  });

  it('returns an error for empty input', () => {
    const result = csvToJson('   ');
    expect(result.ok).toBe(false);
  });
});

// ADR-089
describe('jsonToCsv with nested values', () => {
  it('writes objects and arrays as JSON text instead of "[object Object]"', () => {
    expect(jsonToCsv('[{"nome":"Ana","end":{"cidade":"SP"},"tags":["a","b"]}]')).toEqual({
      ok: true,
      output: 'nome,end,tags\nAna,"{""cidade"":""SP""}","[""a"",""b""]"',
    });
  });

  it('quotes a lone \\r, which would otherwise break the row', () => {
    expect(jsonToCsv('[{"a":"x\\ry"}]')).toEqual({ ok: true, output: 'a\n"x\ry"' });
  });

  it('round-trips through csvToJson', () => {
    const csv = jsonToCsv('[{"a":"x\\ry","b":"1,5","c":"disse \\"oi\\""}]');
    expect(csvToJson((csv as { output: string }).output)).toEqual({
      ok: true,
      output: JSON.stringify([{ a: 'x\ry', b: '1,5', c: 'disse "oi"' }], null, 2),
    });
  });
});

describe('csvToJson separators', () => {
  it.each([
    ['semicolon (Excel em português)', 'nome;preco\nAna;"1,50"\nBia;2,00'],
    ['tab', 'nome\tpreco\nAna\t1,50\nBia\t2,00'],
  ])('detects %s', (_, csv) => {
    expect(csvToJson(csv)).toEqual({
      ok: true,
      output: JSON.stringify([{ nome: 'Ana', preco: '1,50' }, { nome: 'Bia', preco: '2,00' }], null, 2),
    });
  });

  it('keeps comma as the separator when the header has commas', () => {
    expect(csvToJson('nome,obs\nAna,"a;b"')).toEqual({ ok: true, output: JSON.stringify([{ nome: 'Ana', obs: 'a;b' }], null, 2) });
  });

  it('ignores a separator inside a quoted header', () => {
    expect(csvToJson('"a;b",c\n1,2')).toEqual({ ok: true, output: JSON.stringify([{ 'a;b': '1', c: '2' }], null, 2) });
  });

  it('refuses a row with more columns than the header, instead of dropping data', () => {
    expect(csvToJson('a,b\n1,2\n1,2,3')).toEqual({ ok: false, error: 'A linha 3 tem 3 colunas, mas o cabeçalho tem 2.' });
  });
});
