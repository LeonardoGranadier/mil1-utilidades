import { getTextStats } from './textStats';

describe('getTextStats', () => {
  it('is all zeros for an empty text', () => {
    expect(Object.values(getTextStats(''))).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  it('counts a simple text', () => {
    expect(getTextStats('Olá, mundo! Tudo bem?\n\nSim.')).toEqual({
      characters: 25,
      charactersNoSpaces: 22,
      words: 5,
      sentences: 3,
      paragraphs: 2,
      lines: 3,
      readingSeconds: 2,
    });
  });

  it('counts emoji and combined accents as one character', () => {
    expect(getTextStats('👨‍👩‍👧').characters).toBe(1);
    expect(getTextStats('e\u0301').characters).toBe(1);
  });

  it('keeps hyphenated words and decimal numbers together', () => {
    expect(getTextStats("guarda-chuva copo d'água 3,14 — fim").words).toBe(5);
  });

  it('does not split a sentence at a decimal point or repeated marks', () => {
    expect(getTextStats('Custa 3.50 hoje?! Sim...').sentences).toBe(2);
  });

  it('treats Windows line breaks like the others', () => {
    expect(getTextStats('a\r\nb')).toEqual(getTextStats('a\nb'));
  });
});
