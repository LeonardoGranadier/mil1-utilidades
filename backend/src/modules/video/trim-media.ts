import { EVEN_SIZE_FILTER, MediaInputError, MP3_ARGS, MP4_FILE_ARGS, MP4_VIDEO_ARGS, runFfmpeg, withMediaFiles } from './run-ffmpeg.js';
import { mediaKind, type MediaResult, resultType } from './media-kind.js';

const TIMEOUT_MS = 120_000;
const MAX_OUTPUT_BYTES = 200 * 1024 * 1024;

/** Corta um trecho de áudio ou vídeo, de `start` a `end` (segundos). O tipo
 * vem do conteúdo real do arquivo, não da extensão. */
export function trimMedia(mediaBuffer: Buffer, start: number, end: number): Promise<MediaResult> {
  return withMediaFiles([mediaBuffer], async ([inputPath], outputPath) => {
    const { kind, probe } = await mediaKind(mediaBuffer, inputPath);
    if (probe.durationSeconds !== null && start >= probe.durationSeconds) {
      throw new MediaInputError('O início escolhido passa do fim do arquivo.');
    }

    const buffer = await runFfmpeg([inputPath], outputPath, {
      // Antes do `-i`: pula direto para o trecho. Como tudo é recodificado, o corte continua exato.
      inputArgs: ['-ss', start.toFixed(3), '-to', end.toFixed(3)],
      outputArgs: kind === 'video' ? ['-vf', EVEN_SIZE_FILTER, ...MP4_VIDEO_ARGS, '-c:a', 'aac', ...MP4_FILE_ARGS] : MP3_ARGS,
      timeoutMs: TIMEOUT_MS,
      maxOutputBytes: MAX_OUTPUT_BYTES,
    });
    return { buffer, ...resultType(kind) };
  });
}
