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
