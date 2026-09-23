/** Baixa uma imagem já gerada como data URL (ex.: canvas.toDataURL()) —
 * mesma ideia de `downloadBlob`, mas sem precisar converter pra Blob
 * primeiro, já que um `<a href="data:...">` funciona direto. */
export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
