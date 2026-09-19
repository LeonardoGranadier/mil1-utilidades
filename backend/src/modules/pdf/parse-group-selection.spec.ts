import { MAX_SPLIT_GROUPS, parseGroupSelections } from './parse-group-selection.js';

describe('parseGroupSelections', () => {
  it('parses multiple groups separated by ";"', () => {
    expect(parseGroupSelections('1-3;4-6;7', 10)).toEqual([
      [0, 1, 2],
      [3, 4, 5],
      [6],
    ]);
  });

  it('parses a single group', () => {
    expect(parseGroupSelections('2,4', 10)).toEqual([[1, 3]]);
  });

  it('ignores stray whitespace and empty groups', () => {
    expect(parseGroupSelections(' 1 ; ; 2 ', 10)).toEqual([[0], [1]]);
  });

  it('rejects an empty selection', () => {
    expect(() => parseGroupSelections('', 10)).toThrow('Informe ao menos um grupo de páginas');
    expect(() => parseGroupSelections(';;', 10)).toThrow('Informe ao menos um grupo de páginas');
  });

  it('rejects a group with an invalid page, naming which group failed', () => {
    expect(() => parseGroupSelections('1-2;99', 10)).toThrow('Grupo 2 ("99"): Página 99 não existe');
  });

  it('rejects more than MAX_SPLIT_GROUPS groups', () => {
    const tooMany = Array.from({ length: MAX_SPLIT_GROUPS + 1 }, () => '1').join(';');
    expect(() => parseGroupSelections(tooMany, 10)).toThrow(`No máximo ${MAX_SPLIT_GROUPS} grupos por vez.`);
  });

  it('allows exactly MAX_SPLIT_GROUPS groups', () => {
    const exactly = Array.from({ length: MAX_SPLIT_GROUPS }, () => '1').join(';');
    expect(parseGroupSelections(exactly, 10)).toHaveLength(MAX_SPLIT_GROUPS);
  });
});
