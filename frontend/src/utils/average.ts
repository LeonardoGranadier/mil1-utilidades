import { parseNumberInput } from './normalizeNumberInput';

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

/** Lista de números da média simples — antes "7,5 8,5 9" virava
 * silenciosamente 7, 5, 8, 5 e 9 (ADR-080):
 * - com ";" ou quebra de linha, esses separam e a vírgula é decimal ("7,5; 8; 9,25");
 * - separados por espaço com vírgula colada entre dígitos, o espaço separa e
 *   a vírgula é decimal ("7,5 8,5 9");
 * - senão, vírgula e espaço separam e o decimal é o ponto ("8, 9, 10", "8,9,10", "7.5 8 9").
 * Itens inválidos viram `NaN`, para o formulário recusar a entrada inteira. */
export function parseNumberList(input: string): number[] {
  return input
    .split(listSeparator(input))
    .map((piece) => piece.trim())
    .filter((piece) => piece.length > 0)
    .map(parseNumberInput);
}

function listSeparator(input: string): RegExp {
  if (/[;\n]/.test(input)) return /[;\n]+/;
  const spaceSeparated = input.trim().split(/\s+/);
  if (spaceSeparated.length > 1 && spaceSeparated.some((piece) => /\d,\d/.test(piece))) return /\s+/;
  return /[,\s]+/;
}

/** Um par "valor,peso" por linha. Com ";" na linha, ele separa o par e a
 * vírgula fica livre para decimais ("7,5; 2"). Linha que não tenha
 * exatamente duas partes vira `NaN` em vez de ignorar o excesso ("7,5,2"
 * era lido como valor 7 e peso 5, ADR-080). */
export function parseWeightedList(input: string): { value: number; weight: number }[] {
  return input
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const parts = line.split(line.includes(';') ? ';' : ',');
      if (parts.length !== 2) return { value: NaN, weight: NaN };
      return { value: parseNumberInput(parts[0]), weight: parseNumberInput(parts[1]) };
    });
}
