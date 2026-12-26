export interface QuizRound {
  answer: string;
  options: string[];
}

export const QUIZ_ROUNDS = 10;
export const QUIZ_OPTIONS = 4;

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Sorteia as rodadas: nenhum estado se repete como resposta, e cada rodada
 * tem 4 opções diferentes com a certa no meio. */
export function createQuiz(ufs: readonly string[], random: () => number = Math.random): QuizRound[] {
  return shuffle(ufs, random)
    .slice(0, QUIZ_ROUNDS)
    .map((answer) => {
      const wrong = shuffle(
        ufs.filter((uf) => uf !== answer),
        random,
      ).slice(0, QUIZ_OPTIONS - 1);
      return { answer, options: shuffle([answer, ...wrong], random) };
    });
}
