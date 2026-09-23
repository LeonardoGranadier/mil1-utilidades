export type LoanResult = { ok: true; installment: number; totalPaid: number; totalInterest: number } | { ok: false; error: string };

/** Tabela Price (sistema de amortização francês) — o mesmo usado na
 * maioria dos financiamentos/empréstimos no Brasil: parcela fixa.
 * installment = P * i / (1 - (1+i)^-n), com `i` em fração (não %) e `n`
 * o número de parcelas. Caso especial `i = 0` (sem juros): parcela = P/n. */
export function calculateLoanAmortization(principal: number, ratePercent: number, installments: number): LoanResult {
  if (principal <= 0) return { ok: false, error: 'O valor financiado deve ser maior que zero.' };
  if (!Number.isInteger(installments) || installments <= 0) {
    return { ok: false, error: 'O número de parcelas deve ser um inteiro positivo.' };
  }
  if (ratePercent < 0) return { ok: false, error: 'A taxa de juros não pode ser negativa.' };

  const rate = ratePercent / 100;
  const installment = rate === 0 ? principal / installments : (principal * rate) / (1 - Math.pow(1 + rate, -installments));
  const totalPaid = installment * installments;

  return { ok: true, installment, totalPaid, totalInterest: totalPaid - principal };
}
