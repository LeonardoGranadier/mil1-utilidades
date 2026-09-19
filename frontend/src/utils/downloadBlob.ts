/**
 * Baixa um Blob (PDF, imagem etc.) já obtido pelo cliente, sem subir nada
 * de volta ao servidor. Usado para arquivos binários vindos da API (ex.:
 * PDF mesclado) e por `downloadTextFile` para o caso específico de texto.
 *
 * `filename` deve ser definido pelo chamador (não usar diretamente um nome
 * vindo do usuário sem pensar: aqui é só um atributo `download`, sem risco
 * de path traversal, mas ainda assim prefira um nome previsível).
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
