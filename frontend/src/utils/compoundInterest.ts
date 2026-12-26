export interface CompoundInterestResult {
  interest: number;
  total: number;
  /** Valor inicial mais todos os depósitos. */
  invested: number;
}

/** Juros compostos: A = P * (1 + i)^t (i em % ao período, t em número de
 * períodos), mais um depósito opcional no fim de cada período (ADR-115). */
export function calculateCompoundInterest(
  principal: number,
  ratePercent: number,
  periods: number,
  deposit = 0,
): CompoundInterestResult {
  const rate = ratePercent / 100;
  const growth = Math.pow(1 + rate, periods);
  const deposits = rate === 0 ? deposit * periods : (deposit * (growth - 1)) / rate;
  const total = principal * growth + deposits;
  const invested = principal + deposit * periods;
  return { interest: total - invested, total, invested };
}
