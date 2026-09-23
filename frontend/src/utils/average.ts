export type AverageResult = { ok: true; average: number } | { ok: false; error: string };

/** Média aritmética simples. */
export function arithmeticMean(values: number[]): AverageResult {
  if (values.length === 0) return { ok: false, error: 'Informe pelo menos 1 número.' };
  return { ok: true, average: values.reduce((sum, value) => sum + value, 0) / values.length };
}

/** Média ponderada — cada valor tem um peso; soma(valor*peso)/soma(peso). */
export function weightedMean(pairs: { value: number; weight: number }[]): AverageResult {
  if (pairs.length === 0) return { ok: false, error: 'Informe pelo menos 1 par valor/peso.' };
  const totalWeight = pairs.reduce((sum, pair) => sum + pair.weight, 0);
  if (totalWeight === 0) return { ok: false, error: 'A soma dos pesos não pode ser zero.' };
  const weightedSum = pairs.reduce((sum, pair) => sum + pair.value * pair.weight, 0);
  return { ok: true, average: weightedSum / totalWeight };
}
