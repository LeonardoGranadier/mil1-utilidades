import { marked } from 'marked';

export type MarkdownToHtmlResult = { ok: true; output: string } | { ok: false; error: string };

/** Converte Markdown para HTML — igual aos formatadores desta leva,
 * `marked` é tolerante (Markdown não tem uma gramática estrita que
 * "falhe"), o `try/catch` é defensivo. Saída mostrada como texto puro
 * (não renderizada como HTML de verdade na página) — mesmo padrão dos
 * outros conversores de Dev Tools (ex.: JSON↔CSV), e evita a superfície
 * de XSS que renderizar HTML gerado pelo próprio usuário abriria. */
export function markdownToHtml(input: string): MarkdownToHtmlResult {
  try {
    return { ok: true, output: marked.parse(input, { async: false }) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Não foi possível converter o Markdown.' };
  }
}
