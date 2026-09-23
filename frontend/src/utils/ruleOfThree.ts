export type ProportionKind = 'direct' | 'inverse';

/** Regra de três: dado `a` está para `b`, assim como `c` está para `x`.
 * Direta (a/b = c/x): x = (c*b)/a — ex.: 2kg custam R$10, quanto custam 5kg?
 * Inversa (a*b = c*x): x = (a*b)/c — ex.: 4 pedreiros levam 6 dias, quantos
 * dias levam 8 pedreiros? */
export function ruleOfThree(a: number, b: number, c: number, kind: ProportionKind): number {
  if (a === 0 || (kind === 'inverse' && c === 0)) return NaN;
  return kind === 'direct' ? (c * b) / a : (a * b) / c;
}
