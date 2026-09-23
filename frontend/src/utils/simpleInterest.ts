export interface InterestResult {
  interest: number;
  total: number;
}

/** Juros simples: I = P * i * t (i em % ao período, t em número de períodos
 * — o usuário escolhe a unidade, ex.: taxa mensal com prazo em meses). */
export function calculateSimpleInterest(principal: number, ratePercent: number, periods: number): InterestResult {
  const interest = principal * (ratePercent / 100) * periods;
  return { interest, total: principal + interest };
}
