import { probeMediaFile } from './probe-media.js';
import { MediaInputError, runFfmpeg, withMediaFiles } from './run-ffmpeg.js';

const TIMEOUT_MS = 60_000;
const MAX_OUTPUT_BYTES = 30 * 1024 * 1024;

/** Extrai um frame (imagem parada, PNG) de um vídeo no instante `timestamp`,
 * em segundos. */
export function extractVideoFrame(videoBuffer: Buffer, timestamp: number): Promise<Buffer> {
  return withMediaFiles([videoBuffer], async ([inputPath], outputPath) => {
    const { durationSeconds } = await probeMediaFile(inputPath);
    const outOfRange = new MediaInputError('Não foi possível extrair um frame nesse instante — verifique se ele está dentro da duração do vídeo.');
    if (durationSeconds !== null && timestamp > durationSeconds) throw outOfRange;

    try {
      return await runFfmpeg([inputPath], outputPath, {
        inputArgs: ['-ss', timestamp.toFixed(3)],
        outputArgs: ['-frames:v', '1', '-c:v', 'png', '-f', 'image2pipe'],
        timeoutMs: TIMEOUT_MS,
        maxOutputBytes: MAX_OUTPUT_BYTES,
      });
    } catch (error) {
      // Bem no fim do vídeo não há mais imagem: o ffmpeg termina sem erro e sem saída.
      if (error instanceof Error && error.message.includes('sem gravar nada')) throw outOfRange;
      throw error;
    }
  });
}
