import beautify from 'js-beautify';

export type FormatHtmlResult = { ok: true; output: string } | { ok: false; error: string };

/** Formata (indenta) HTML — `js-beautify` é tolerante por natureza (não
 * valida estrutura, só reformata o que reconhece), então o `try/catch`
 * aqui é defensivo, não uma validação real como em `formatJson`. */
export function formatHtml(input: string): FormatHtmlResult {
  try {
    return { ok: true, output: beautify.html(input, { indent_size: 2 }) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Não foi possível formatar o HTML.' };
  }
}
