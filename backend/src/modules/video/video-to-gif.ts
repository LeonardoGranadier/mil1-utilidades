import { runFfmpeg, withMediaFiles } from './run-ffmpeg.js';

const TIMEOUT_MS = 120_000;
const MAX_OUTPUT_BYTES = 100 * 1024 * 1024;

// 10fps e largura máxima de 480px: GIF sem esses limites fica enorme (cada
// frame é essencialmente uma imagem nova). Vídeo menor que isso não é ampliado.
const MAX_WIDTH = 480;
const FPS = 10;

/** Converte vídeo em GIF animado. */
export function videoToGif(videoBuffer: Buffer): Promise<Buffer> {
  return withMediaFiles([videoBuffer], (inputPaths, outputPath) =>
    runFfmpeg(inputPaths, outputPath, {
      outputArgs: ['-vf', `fps=${FPS},scale=min(${MAX_WIDTH}\\,iw):-1:flags=lanczos`, '-f', 'gif'],
      timeoutMs: TIMEOUT_MS,
      maxOutputBytes: MAX_OUTPUT_BYTES,
    }),
  );
}
