/** "Relatório final.docx" → "Relatório final.pdf" — o nome é usado só no
 * download local (atributo `download`), nunca vai para o servidor. */
export function pdfNameFor(originalName: string): string {
  const base = originalName.replace(/\.(docx|doc|odt)$/i, '').trim();
  return `${base || 'documento'}.pdf`;
}
