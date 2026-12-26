export interface NameFigures {
  total: number;
  /** % da população. */
  percent: number;
  rank: number;
  women: number;
  men: number;
  /** Idade mediana de quem tem o nome. */
  medianAge: number | null;
  /** Pessoas vivas em 2022 pela década de nascimento. A primeira, 1930,
   * inclui quem nasceu antes. */
  decades: { decade: number; people: number }[];
}

/** O primeiro nome como o IBGE guarda: minúsculo e sem acento. `null` se não
 * for um nome só, com letras. */
export function normalizeName(text: string): string | null {
  const name = text
    .trim()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
  return /^[a-z]{2,40}$/.test(name) ? name : null;
}

export function parseNameFigures(raw: unknown): NameFigures {
  const data = (raw ?? {}) as Record<string, unknown>;
  const count = (value: unknown) => (typeof value === 'number' && value >= 0 ? value : 0);
  if (!(count(data.frequencia) > 0) || !(count(data.rank) > 0) || !Array.isArray(data.decadas)) {
    throw new Error('Unexpected names format');
  }
  return {
    total: count(data.frequencia),
    percent: count(data.percent),
    rank: count(data.rank),
    women: count(data.mulheres),
    men: count(data.homens),
    medianAge: typeof data.idade === 'number' ? data.idade : null,
    // Cada item é `{ "1980": 106516 }`.
    decades: (data.decadas as Record<string, unknown>[])
      .flatMap((item) => Object.entries(item ?? {}))
      .map(([decade, people]) => ({ decade: Number(decade), people: count(people) }))
      .filter(({ decade }) => Number.isInteger(decade))
      .sort((a, b) => a.decade - b.decade),
  };
}
