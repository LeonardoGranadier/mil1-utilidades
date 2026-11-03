/** "Relatório final.pdf" → "Relatório final.docx" (PDF → Word, ADR-093). O
 * nome é usado só no download local, nunca vai para o servidor. */
export function docxNameFor(originalName: string): string {
  const base = originalName.replace(/\.pdf$/i, '').trim();
  return `${base || 'documento'}.docx`;
}
