import { getLanguage } from './i18n';

/** Aceita tanto "1234.56" (ponto decimal) quanto "1.234,56" (formato
 * brasileiro, ponto de milhar + vírgula decimal) e normaliza pro formato
 * que `extenso` espera (ponto decimal, sem separador de milhar).
 *
 * Sem vírgula, só pontos agrupando de 3 em 3 ("1.000", "2.500.000") são
 * milhar no formato brasileiro — antes eram lidos como decimal ("1.000"
 * virava "um", ADR-079). Qualquer outro ponto ("1.5", "1234.56") continua
 * sendo o decimal. Um zero à esquerda ("0.125", "0.500") nunca é milhar:
 * é decimal (ADR-080). */
export function normalizeNumberInput(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes(',')) {
    return trimmed.replace(/\./g, '').replace(',', '.');
  }
  if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(trimmed)) {
    return trimmed.replace(/\./g, '');
  }
  return trimmed;
}

function normalizeEnglish(raw: string): string {
  const trimmed = raw.trim();
  if (/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(trimmed)) return trimmed.replace(/,/g, '');
  return trimmed.includes(',') ? normalizeNumberInput(trimmed) : trimmed;
}

/** `normalizeNumberInput` no idioma do site: em inglês, "1,234.56" (ADR-119). */
export function normalizeTypedNumber(raw: string): string {
  return getLanguage() === 'en' ? normalizeEnglish(raw) : normalizeNumberInput(raw);
}

/** Lê um número digitado no formato brasileiro ou com ponto decimal (mesmas
 * regras de `normalizeNumberInput`) e devolve `NaN` para qualquer coisa que
 * não seja um número simples — usado nas calculadoras de Matemática e
 * Finanças, que antes usavam `Number()` direto: "1.000" virava 1 e "49,90"
 * era recusado (ADR-080). `Number()` também aceitaria "1e3", "0x10" e
 * "Infinity", que não fazem sentido num campo de valor.
 *
 * Com o site em inglês, "1,000" e "1,234.56" são mil e pouco, e "1.000" é um
 * (ADR-119). Vírgula fora desse agrupamento ("49,90") segue sendo decimal. */
export function parseNumberInput(raw: string): number {
  const normalized = normalizeTypedNumber(raw);
  return /^-?(\d+(\.\d+)?|\.\d+)$/.test(normalized) ? Number(normalized) : NaN;
}
