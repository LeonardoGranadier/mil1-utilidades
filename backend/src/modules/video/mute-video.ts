import { EVEN_SIZE_FILTER, MP4_FILE_ARGS, MP4_VIDEO_ARGS, runFfmpeg, withMediaFiles } from './run-ffmpeg.js';

const TIMEOUT_MS = 180_000;
const MAX_OUTPUT_BYTES = 300 * 1024 * 1024;

/** Remove a trilha de áudio de um vídeo (`-an`). */
export function muteVideo(videoBuffer: Buffer): Promise<Buffer> {
  return withMediaFiles([videoBuffer], (inputPaths, outputPath) =>
    runFfmpeg(inputPaths, outputPath, {
      outputArgs: ['-vf', EVEN_SIZE_FILTER, ...MP4_VIDEO_ARGS, '-an', ...MP4_FILE_ARGS],
      timeoutMs: TIMEOUT_MS,
      maxOutputBytes: MAX_OUTPUT_BYTES,
    }),
  );
}
