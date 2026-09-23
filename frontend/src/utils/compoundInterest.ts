import type { InterestResult } from './simpleInterest';

/** Juros compostos: A = P * (1 + i)^t (i em % ao período, t em número de períodos). */
export function calculateCompoundInterest(principal: number, ratePercent: number, periods: number): InterestResult {
  const total = principal * Math.pow(1 + ratePercent / 100, periods);
  return { interest: total - principal, total };
}
