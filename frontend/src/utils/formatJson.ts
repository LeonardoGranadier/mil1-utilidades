export type FormatJsonResult = { ok: true; output: string } | { ok: false; error: string };

/** Formata (indentado) ou minifica um JSON — valida no processo (`JSON.parse`
 * já rejeita qualquer coisa inválida com uma mensagem de erro nativa). */
export function formatJson(input: string, mode: 'pretty' | 'minify' = 'pretty'): FormatJsonResult {
  try {
    const parsed = JSON.parse(input);
    return { ok: true, output: mode === 'pretty' ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'JSON inválido' };
  }
}
