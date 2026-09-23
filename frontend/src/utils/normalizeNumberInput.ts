/** Aceita tanto "1234.56" (ponto decimal) quanto "1.234,56" (formato
 * brasileiro, ponto de milhar + vírgula decimal) e normaliza pro formato
 * que `extenso` espera (ponto decimal, sem separador de milhar). Se não
 * houver vírgula, assume que o ponto (se houver) já é o decimal. */
export function normalizeNumberInput(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes(',')) {
    return trimmed.replace(/\./g, '').replace(',', '.');
  }
  return trimmed;
}
