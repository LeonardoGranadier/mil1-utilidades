import beautify from 'js-beautify';

export type FormatCssResult = { ok: true; output: string } | { ok: false; error: string };

/** Formata (indenta) CSS — mesmo caráter tolerante do `formatHtml`
 * (`js-beautify` não valida a sintaxe, só reformata). */
export function formatCss(input: string): FormatCssResult {
  try {
    return { ok: true, output: beautify.css(input, { indent_size: 2 }) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Não foi possível formatar o CSS.' };
  }
}
