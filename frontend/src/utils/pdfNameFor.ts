/** "Relatório final.docx" → "Relatório final.pdf" (também planilhas e
 * apresentações, ADR-086) — o nome é usado só no
 * download local (atributo `download`), nunca vai para o servidor. */
export function pdfNameFor(originalName: string): string {
  const base = originalName.replace(/\.(docx|doc|odt|xlsx|xls|ods|pptx|ppt|odp)$/i, '').trim();
  return `${base || 'documento'}.pdf`;
}
