/** Carrega um arquivo de imagem num `<img>` em memória — primeiro passo
 * de qualquer edição via `<canvas>` (redimensionar, cortar, girar etc.).
 * Roda inteiro no navegador, nunca sobe o arquivo pra lugar nenhum. */
export function loadImageFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível abrir essa imagem. Verifique se o arquivo não está corrompido.'));
    };
    img.src = url;
  });
}
