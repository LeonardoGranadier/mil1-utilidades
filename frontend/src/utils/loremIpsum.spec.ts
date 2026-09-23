import { generateLoremIpsum } from './loremIpsum';

describe('generateLoremIpsum', () => {
  it('generates the exact number of words when unit is "words"', () => {
    const result = generateLoremIpsum('words', 10);
    expect(result.ok).toBe(true);
    const text = (result as { ok: true; text: string }).text;
    expect(text.split(' ')).toHaveLength(10);
    expect(text).toMatch(/^[a-z ]+$/);
  });

  it('generates the exact number of sentences when unit is "sentences"', () => {
    const result = generateLoremIpsum('sentences', 3);
    expect(result.ok).toBe(true);
    const text = (result as { ok: true; text: string }).text;
    // cada frase termina com ".", começa com maiúscula.
    const sentences = text.split('. ').map((s) => s.replace(/\.$/, ''));
    expect(sentences).toHaveLength(3);
    sentences.forEach((sentence) => expect(sentence[0]).toMatch(/[A-Z]/));
  });

  it('generates the exact number of paragraphs, separated by a blank line', () => {
    const result = generateLoremIpsum('paragraphs', 2);
    expect(result.ok).toBe(true);
    const text = (result as { ok: true; text: string }).text;
    expect(text.split('\n\n')).toHaveLength(2);
  });

  it('produces different text on each call', () => {
    const a = generateLoremIpsum('words', 20);
    const b = generateLoremIpsum('words', 20);
    expect(a).not.toEqual(b);
  });

  it('rejects a count outside 1-200', () => {
    expect(generateLoremIpsum('words', 0).ok).toBe(false);
    expect(generateLoremIpsum('words', 201).ok).toBe(false);
    expect(generateLoremIpsum('words', 1.5).ok).toBe(false);
  });
});
