const BUSINESS_DAYS_PER_YEAR = 252;
const BUSINESS_DAYS_PER_MONTH = BUSINESS_DAYS_PER_YEAR / 12;

/** Imposto de renda sobre o rendimento, pela tabela regressiva (Lei 11.033/2004). */
export function incomeTaxRate(months: number): number {
  const days = (months * 365) / 12;
  if (days <= 180) return 0.225;
  if (days <= 360) return 0.2;
  if (days <= 720) return 0.175;
  return 0.15;
}

export interface SavingsInput {
  amount: number;
  months: number;
  /** Quanto o CDB paga do CDI, em %. */
  cdiShare: number;
  /** % ao ano */
  cdi: number;
  /** % ao mês */
  savings: number;
}

export interface SavingsResult {
  savingsTotal: number;
  /** Já sem o imposto. */
  cdbTotal: number;
  tax: number;
  taxRate: number;
  /** % do CDI em que os dois empatam. */
  breakEven: number;
}

/** Supõe as taxas de hoje constantes durante todo o prazo. */
export function compareSavings({ amount, months, cdiShare, cdi, savings }: SavingsInput): SavingsResult {
  const days = months * BUSINESS_DAYS_PER_MONTH;
  const dailyCdi = (1 + cdi / 100) ** (1 / BUSINESS_DAYS_PER_YEAR) - 1;
  const taxRate = incomeTaxRate(months);
  const gain = amount * ((1 + (dailyCdi * cdiShare) / 100) ** days - 1);
  const savingsGain = amount * ((1 + savings / 100) ** months - 1);
  // Rendimento bruto que, depois do imposto, iguala a poupança.
  const grossNeeded = 1 + savingsGain / amount / (1 - taxRate);
  return {
    savingsTotal: amount + savingsGain,
    cdbTotal: amount + gain * (1 - taxRate),
    tax: gain * taxRate,
    taxRate,
    breakEven: ((grossNeeded ** (1 / days) - 1) / dailyCdi) * 100,
  };
}
