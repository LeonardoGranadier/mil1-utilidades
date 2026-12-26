import { cronToText } from './cronToText';
import { decodeJwt } from './decodeJwt';
import { translateDevToolsMessage } from './devToolsMessages';
import { csvToJson, jsonToCsv } from './jsonCsv';
import { dateToUnix } from './timestampConverter';
import { encodeUrlText } from './urlEncode';
import { convertYamlJson } from './yamlJson';

const rows = (csv: string) => {
  const result = csvToJson(csv);
  return result.ok ? (JSON.parse(result.output) as unknown) : result.error;
};

// Correções do ADR-127.
describe('CSV', () => {
  it('treats a quote inside a field as text', () => {
    expect(rows('produto,preco\nTV 32",100\nCabo,5')).toEqual([
      { produto: 'TV 32"', preco: '100' },
      { produto: 'Cabo', preco: '5' },
    ]);
    expect(rows('a,b\n"x ""y"", z",1')).toEqual([{ a: 'x "y", z', b: '1' }]);
  });

  it('refuses an unclosed quote and a repeated column, instead of losing data', () => {
    expect(rows('a,b\n"x,1\ny,2')).toBe('Há aspas abertas que não fecham no CSV.');
    expect(rows('nome,tel,tel\nAna,1,2')).toBe('A coluna "tel" aparece mais de uma vez no cabeçalho. Renomeie uma delas.');
  });

  it('keeps an empty first column, and ignores blank space around the text', () => {
    expect(rows('\tjan\nvendas\t1')).toEqual([{ '': 'vendas', jan: '1' }]);
    expect(rows('\n  a,b\n1,2\n   ')).toEqual([{ a: '1', b: '2' }]);
    expect(rows(' \n ')).toBe('CSV vazio.');
  });

  it('keeps every digit of the numbers in the JSON', () => {
    expect(jsonToCsv('[{"id":12345678901234567890,"v":1.10,"x":{"id":12345678901234567890}}]')).toEqual({
      ok: true,
      output: 'id,v,x\n12345678901234567890,1.10,"{""id"":12345678901234567890}"',
    });
    expect(jsonToCsv('[1.10]').ok).toBe(false);
  });
});

describe('YAML', () => {
  it('turns several documents into a list', () => {
    const result = convertYamlJson('a: 1\n---\nb: 2', 'yaml-to-json');
    expect(result.ok && JSON.parse(result.output)).toEqual([{ a: 1 }, { b: 2 }]);
  });

  it('warns about a rounded number, in both directions', () => {
    expect(convertYamlJson('id: 12345678901234567890', 'yaml-to-json')).toMatchObject({ ok: true, roundedNumbers: true });
    expect(convertYamlJson('{"id":12345678901234567890}', 'json-to-yaml')).toMatchObject({ ok: true, roundedNumbers: true });
    expect(convertYamlJson('id: "12345678901234567890"', 'yaml-to-json')).not.toHaveProperty('roundedNumbers');
  });
});

it('JWT: keeps large numbers and accepts the "Bearer" prefix', () => {
  const result = decodeJwt(`Bearer ${btoa('{"alg":"none"}')}.${btoa('{"id":12345678901234567890}')}.x`);
  expect(result).toMatchObject({ ok: true, payload: '{\n  "id": 12345678901234567890\n}' });
});

it('URL: explains a broken character', () => {
  expect(encodeUrlText('a\ud83d').ok).toBe(false);
});

it('cron: a field starting with * does not get the "either one" warning', () => {
  expect(cronToText('0 0 */2 * 1')).toMatchObject({ ok: true, warnings: [] });
  expect(cronToText('0 0 13 * 5')).toMatchObject({ ok: true, warnings: [expect.stringContaining('qualquer um dos dois')] });
  expect(cronToText('0 9 * * 1-5', 'en')).toMatchObject({ ok: true, text: 'At 09:00 AM, Monday through Friday' });
});

it('timestamp: slashes follow the language of the site', () => {
  const at = (month: number, day: number) => new Date(2024, month - 1, day).getTime();
  expect(dateToUnix('01/02/2024')).toMatchObject({ milliseconds: at(2, 1) });
  expect(dateToUnix('01/02/2024', 'en')).toMatchObject({ milliseconds: at(1, 2), read: expect.stringContaining('Jan 02, 2024') });
  expect(dateToUnix('13/02/2024', 'en').ok).toBe(false);
});

// Toda mensagem dos utilitários destas telas precisa de tradução.
const sources = import.meta.glob<string>(
  './{base64,colorConverter,cronToText,decodeJwt,diffText,formatCss,formatHtml,formatJavaScript,formatJson,formatSql,jsonCsv,markdownToHtml,runRegex,testRegex,timestampConverter,urlEncode,yamlJson}.ts',
  { query: '?raw', import: 'default', eager: true },
);
it('has every message in English', () => {
  expect(Object.keys(sources)).toHaveLength(17);
  const messages = Object.values(sources).flatMap((code) =>
    [...code.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '').matchAll(/(['`])((?:(?!\1)[^\\\n])*)\1/g)]
      .map((match) => match[2])
      .filter((text) => text !== 'SQL padrão' /* rótulo, traduzido na tela */ && /\s/.test(text) && /[à-ú]|\b(Use|Digite|vazio)\b/i.test(text)),
  );
  expect(messages.length).toBeGreaterThan(30);
  const untranslated = messages.filter((text) => {
    const example = text.replace(/\$\{[^}]*\}/g, '7');
    return translateDevToolsMessage('en', example) === example;
  });
  expect(untranslated).toEqual([]);
});
