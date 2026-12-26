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

/** Sorteia as rodadas: nenhuma resposta se repete, e cada rodada tem 4
 * opções diferentes com a certa no meio. `lookalikes` são pares que não
 * podem aparecer juntos, por serem quase iguais na imagem. */
export function createQuiz(
  ids: readonly string[],
  lookalikes: readonly (readonly [string, string])[] = [],
  random: () => number = Math.random,
): QuizRound[] {
  const alike = (a: string, b: string) => lookalikes.some((pair) => pair.includes(a) && pair.includes(b));
  return shuffle(ids, random)
    .slice(0, QUIZ_ROUNDS)
    .map((answer) => {
      const wrong = shuffle(
        ids.filter((id) => id !== answer && !alike(id, answer)),
        random,
      ).slice(0, QUIZ_OPTIONS - 1);
      return { answer, options: shuffle([answer, ...wrong], random) };
    });
}
