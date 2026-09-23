/** `canvas.toBlob()` embrulhado numa Promise — API nativa só aceita
 * callback. `quality` só faz diferença para `image/jpeg`/`image/webp`
 * (formatos com compressão configurável); ignorado para `image/png`. */
export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Não foi possível gerar a imagem.'));
      },
      type,
      quality,
    );
  });
}

/** Formato de saída "seguro": preserva JPEG/PNG/WebP de entrada; qualquer
 * outro tipo (ex.: GIF, ou tipo vazio/desconhecido) cai para PNG, que o
 * `<canvas>` sempre sabe exportar sem perda. */
export function safeOutputMimeType(inputType: string): string {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(inputType) ? inputType : 'image/png';
}

export function extensionForMimeType(mimeType: string): string {
  if (mimeType === 'image/jpeg') return 'jpg';
  if (mimeType === 'image/webp') return 'webp';
  return 'png';
}
