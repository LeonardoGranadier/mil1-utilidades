export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  /** Tempo de leitura em segundos, a 200 palavras por minuto. */
  readingSeconds: number;
}

const WORDS_PER_MINUTE = 200;
// Letras/números, com hífen, apóstrofo, ponto ou vírgula no meio contando
// como a mesma palavra: "guarda-chuva", "d'água", "3,14".
const WORD = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:[-'’.,][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu;

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('pt-BR', { granularity: 'grapheme' }) : null;

/** Conta o que a pessoa vê: um emoji ou uma letra com acento é 1 caractere,
 * mesmo quando `length` diz 2 ou mais. */
function countCharacters(text: string): number {
  if (!segmenter) return [...text].length;
  let count = 0;
  for (const _segment of segmenter.segment(text)) count++;
  return count;
}

export function getTextStats(raw: string): TextStats {
  const text = raw.replace(/\r\n?/g, '\n');
  const words = text.match(WORD)?.length ?? 0;
  const hasLetters = (part: string) => /[\p{L}\p{N}]/u.test(part);

  return {
    // Quebra de linha não entra na conta, como nos editores de texto.
    characters: countCharacters(text.replace(/\n/g, '')),
    charactersNoSpaces: countCharacters(text.replace(/\s/g, '')),
    words,
    sentences: text.split(/[.!?…]+(?=[\s"'”’)\]]|$)|\n+/).filter(hasLetters).length,
    paragraphs: text.split(/\n+/).filter((part) => part.trim() !== '').length,
    lines: text === '' ? 0 : text.split('\n').length,
    readingSeconds: Math.ceil((words / WORDS_PER_MINUTE) * 60),
  };
}
