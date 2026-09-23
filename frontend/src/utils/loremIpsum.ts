export type LoremUnit = 'words' | 'sentences' | 'paragraphs';

export type LoremIpsumResult = { ok: true; text: string } | { ok: false; error: string };

// Banco de palavras latinas "de mentira" padrão do gênero — mesmo texto
// clássico usado por praticamente todo gerador de Lorem Ipsum.
const WORD_BANK = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip',
  'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'eu', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat',
  'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim',
  'id', 'est', 'laborum',
];

const MIN_WORDS_PER_SENTENCE = 6;
const MAX_WORDS_PER_SENTENCE = 14;
const MIN_SENTENCES_PER_PARAGRAPH = 3;
const MAX_SENTENCES_PER_PARAGRAPH = 6;

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomWord(): string {
  return WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
}

function buildSentence(wordCount: number): string {
  const words = Array.from({ length: wordCount }, randomWord);
  return `${words[0][0].toUpperCase()}${words[0].slice(1)} ${words.slice(1).join(' ')}.`;
}

function buildParagraph(sentenceCount: number): string {
  return Array.from({ length: sentenceCount }, () => buildSentence(randomInt(MIN_WORDS_PER_SENTENCE, MAX_WORDS_PER_SENTENCE))).join(
    ' ',
  );
}

/** Gera texto placeholder "Lorem Ipsum" — `count` palavras, frases ou
 * parágrafos (separados por linha em branco), conforme `unit`. */
export function generateLoremIpsum(unit: LoremUnit, count: number): LoremIpsumResult {
  if (!Number.isInteger(count) || count < 1 || count > 200) {
    return { ok: false, error: 'A quantidade deve ser um número inteiro entre 1 e 200.' };
  }

  if (unit === 'words') {
    return { ok: true, text: Array.from({ length: count }, randomWord).join(' ') };
  }
  if (unit === 'sentences') {
    return { ok: true, text: Array.from({ length: count }, () => buildSentence(randomInt(MIN_WORDS_PER_SENTENCE, MAX_WORDS_PER_SENTENCE))).join(' ') };
  }
  return {
    ok: true,
    text: Array.from({ length: count }, () => buildParagraph(randomInt(MIN_SENTENCES_PER_PARAGRAPH, MAX_SENTENCES_PER_PARAGRAPH))).join(
      '\n\n',
    ),
  };
}
