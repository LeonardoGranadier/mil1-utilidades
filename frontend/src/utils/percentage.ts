/** "Quanto é X% de Y" — ex.: 20% de 50 = 10. */
export function percentOf(percent: number, total: number): number {
  return (percent / 100) * total;
}

/** "X é que % de Y" — ex.: 10 é 20% de 50. */
export function whatPercentIs(part: number, total: number): number {
  if (total === 0) return NaN;
  return (part / total) * 100;
}

/** Aplica um aumento (+) ou desconto (-) percentual sobre um valor — ex.:
 * aumentar 100 em 10% = 110; diminuir 100 em 10% = 90. */
export function applyPercentChange(value: number, percent: number, direction: 'increase' | 'decrease'): number {
  const factor = direction === 'increase' ? 1 + percent / 100 : 1 - percent / 100;
  return value * factor;
}
