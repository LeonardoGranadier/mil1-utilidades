/** Aceita tanto "1234.56" (ponto decimal) quanto "1.234,56" (formato
 * brasileiro, ponto de milhar + vírgula decimal) e normaliza pro formato
 * que `extenso` espera (ponto decimal, sem separador de milhar).
 *
 * Sem vírgula, só pontos agrupando de 3 em 3 ("1.000", "2.500.000") são
 * milhar no formato brasileiro — antes eram lidos como decimal ("1.000"
 * virava "um", ADR-079). Qualquer outro ponto ("1.5", "1234.56") continua
 * sendo o decimal. */
export function normalizeNumberInput(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes(',')) {
    return trimmed.replace(/\./g, '').replace(',', '.');
  }
  if (/^-?\d{1,3}(\.\d{3})+$/.test(trimmed)) {
    return trimmed.replace(/\./g, '');
  }
  return trimmed;
}
