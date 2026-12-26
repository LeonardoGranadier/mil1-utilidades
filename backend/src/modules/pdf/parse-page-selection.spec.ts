import { parsePageSelection } from './parse-page-selection.js';

describe('parsePageSelection', () => {
  it('parses a simple comma-separated list (1-indexed in, 0-indexed out)', () => {
    expect(parsePageSelection('1,3,5', 10)).toEqual([0, 2, 4]);
  });

  it('parses a range', () => {
    expect(parsePageSelection('2-4', 10)).toEqual([1, 2, 3]);
  });

  it('parses a mix of single pages and ranges', () => {
    expect(parsePageSelection('1,3-5,8', 10)).toEqual([0, 2, 3, 4, 7]);
  });

  it('preserves order, allowing reordering and repeats', () => {
    expect(parsePageSelection('3,1,1,2', 10)).toEqual([2, 0, 0, 1]);
  });

  it('ignores stray whitespace and empty segments', () => {
    expect(parsePageSelection(' 1 , , 2 ', 10)).toEqual([0, 1]);
  });

  it('rejects an empty selection', () => {
    expect(() => parsePageSelection('', 10)).toThrow('Selecione ao menos uma página.');
    expect(() => parsePageSelection('   ', 10)).toThrow('Selecione ao menos uma página.');
  });

  it('rejects a page below 1', () => {
    expect(() => parsePageSelection('0', 10)).toThrow('Página 0 não existe');
  });

  it('rejects a page beyond the document length', () => {
    expect(() => parsePageSelection('11', 10)).toThrow('Página 11 não existe neste PDF (ele tem 10 páginas).');
  });

  it('rejects an inverted range', () => {
    expect(() => parsePageSelection('5-3', 10)).toThrow('Intervalo de páginas inválido: "5-3".');
  });

  it('rejects garbage input', () => {
    expect(() => parsePageSelection('abc', 10)).toThrow('Não entendi "abc"');
  });

  it('singularizes the page count in the error message for a 1-page document', () => {
    expect(() => parsePageSelection('2', 1)).toThrow('ele tem 1 página)');
  });

  it('refuses a range past the end of the PDF', () => {
    expect(() => parsePageSelection('1-5000', 3)).toThrow('não existe neste PDF');
    expect(() => parsePageSelection('5000-6000', 3)).toThrow('não existe neste PDF');
  });

  it('refuses repeating ranges beyond the limit', () => {
    expect(() => parsePageSelection('1-1000,'.repeat(3), 1000)).toThrow('No máximo 2000 páginas por vez.');
    expect(parsePageSelection('1-1000,1-1000', 1000)).toHaveLength(2000);
    expect(parsePageSelection('1-3000', 3000)).toHaveLength(3000);
  });
});
