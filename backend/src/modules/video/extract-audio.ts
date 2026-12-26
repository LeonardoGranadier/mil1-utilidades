import { probeMediaFile } from './probe-media.js';
import { MediaInputError, MP3_ARGS, runFfmpeg, withMediaFiles } from './run-ffmpeg.js';

// Vídeo pode demorar mais para processar que OCR/PDF — timeout maior.
const TIMEOUT_MS = 120_000;
const MAX_OUTPUT_BYTES = 50 * 1024 * 1024;

/** Extrai a trilha de áudio de um vídeo como MP3. */
export function extractAudioFromVideo(videoBuffer: Buffer): Promise<Buffer> {
  return withMediaFiles([videoBuffer], async (inputPaths, outputPath) => {
    const { hasAudio } = await probeMediaFile(inputPaths[0]);
    if (!hasAudio) throw new MediaInputError('Este vídeo não tem áudio.');
    return runFfmpeg(inputPaths, outputPath, { outputArgs: MP3_ARGS, timeoutMs: TIMEOUT_MS, maxOutputBytes: MAX_OUTPUT_BYTES });
  });
}
