import { mediaKind, type MediaResult, resultType } from './media-kind.js';
import { EVEN_SIZE_FILTER, MP3_ARGS, MP4_FILE_ARGS, MP4_VIDEO_ARGS, runFfmpeg, withMediaFiles } from './run-ffmpeg.js';

const TIMEOUT_MS = 180_000;
const MAX_OUTPUT_BYTES = 300 * 1024 * 1024;

// O filtro `atempo` do ffmpeg só aceita um fator entre 0.5 e 2.0 numa
// única instância (fora disso precisaria encadear vários atempo em
// sequência) — o controller já recusa fora desse intervalo; a conferência
// abaixo é defesa em profundidade.
export const MIN_SPEED = 0.5;
export const MAX_SPEED = 2.0;

/** Acelera/desacelera áudio ou vídeo (0.5 = metade da velocidade, 2.0 = o
 * dobro). Detecta o tipo pelo conteúdo real do arquivo. */
export async function speedMedia(mediaBuffer: Buffer, factor: number): Promise<MediaResult> {
  if (!(factor >= MIN_SPEED && factor <= MAX_SPEED)) {
    throw new Error(`O fator de velocidade deve estar entre ${MIN_SPEED} e ${MAX_SPEED}.`);
  }

  return withMediaFiles([mediaBuffer], async ([inputPath], outputPath) => {
    const { kind, probe } = await mediaKind(mediaBuffer, inputPath);
    const audioFilter = ['-filter:a', `atempo=${factor}`];
    const buffer = await runFfmpeg([inputPath], outputPath, {
      outputArgs:
        kind === 'video'
          ? [
              '-filter:v',
              `setpts=${1 / factor}*PTS,${EVEN_SIZE_FILTER}`,
              // Vídeo sem faixa de áudio (ADR-078): não há o que filtrar.
              ...(probe.hasAudio ? [...audioFilter, '-c:a', 'aac'] : ['-an']),
              ...MP4_VIDEO_ARGS,
              ...MP4_FILE_ARGS,
            ]
          : [...audioFilter, ...MP3_ARGS],
      timeoutMs: TIMEOUT_MS,
      maxOutputBytes: MAX_OUTPUT_BYTES,
    });
    return { buffer, ...resultType(kind) };
  });
}
