/**
 * Baixa uma string como arquivo .txt no navegador. Não sobe nada ao
 * servidor — o texto já está no cliente (resultado de OCR/transcrição).
 *
 * `filename` deve ser definido pelo chamador (não usar diretamente um nome
 * vindo do usuário sem pensar: aqui é só um atributo `download`, sem risco
 * de path traversal, mas ainda assim prefira um nome previsível).
 */
export function downloadTextFile(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
