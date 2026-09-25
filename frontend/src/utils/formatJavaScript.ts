import beautify from 'js-beautify';

export type FormatJavaScriptResult = { ok: true; output: string } | { ok: false; error: string };

/** Formata (indenta) JavaScript — mesmo caráter tolerante do `formatHtml`
 * (`js-beautify` não valida a sintaxe, só reformata; não confundir com
 * `formatJson`, que valida de verdade via `JSON.parse`). */
export function formatJavaScript(input: string): FormatJavaScriptResult {
  try {
    return { ok: true, output: beautify.js(input, { indent_size: 2 }) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Não foi possível formatar o JavaScript.' };
  }
}
