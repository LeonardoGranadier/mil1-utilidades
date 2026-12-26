import { MP3_ARGS, runFfmpeg, withMediaFiles } from '../video/run-ffmpeg.js';

const TIMEOUT_MS = 60_000;
const MAX_OUTPUT_BYTES = 100 * 1024 * 1024;

/** Normaliza o volume de um áudio (filtro `loudnorm`, padrão EBU R128). */
export function normalizeAudio(audioBuffer: Buffer): Promise<Buffer> {
  return withMediaFiles([audioBuffer], (inputPaths, outputPath) =>
    runFfmpeg(inputPaths, outputPath, {
      outputArgs: ['-af', 'loudnorm', ...MP3_ARGS],
      timeoutMs: TIMEOUT_MS,
      maxOutputBytes: MAX_OUTPUT_BYTES,
    }),
  );
}
