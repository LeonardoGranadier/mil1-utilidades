import { detectMediaType } from '../../common/validators/detect-media-type.js';
import type { MediaResult } from './media-kind.js';
import { probeMediaFile, type MediaProbe } from './probe-media.js';
import { MediaInputError, MP3_ARGS, MP4_FILE_ARGS, MP4_VIDEO_ARGS, runFfmpeg, withMediaFiles } from './run-ffmpeg.js';

const TIMEOUT_MS = 180_000;
const MAX_OUTPUT_BYTES = 300 * 1024 * 1024;

/** Junta 2+ arquivos de áudio OU vídeo (todos do mesmo tipo — misturar os
 * dois não faz sentido, rejeitado com uma mensagem clara). */
export async function mergeMedia(buffers: Buffer[]): Promise<MediaResult> {
  if (buffers.length < 2) {
    throw new Error('Envie pelo menos 2 arquivos para juntar.');
  }

  const detections = buffers.map((buffer) => detectMediaType(buffer));
  if (detections.some((d) => d === null)) {
    throw new Error('Algum arquivo não foi reconhecido como um áudio ou vídeo válido.');
  }

  const kinds = new Set(detections.map((d) => d!.kind));
  if (kinds.size > 1) {
    throw new MediaInputError('Todos os arquivos precisam ser do mesmo tipo (só áudios, ou só vídeos) para serem juntados.');
  }

  return withMediaFiles(buffers, async (inputPaths, outputPath) => {
    const { filter, outputArgs, contentType, extension } =
      detections[0]!.kind === 'audio'
        ? buildAudioConcatGraph(inputPaths.length)
        : buildVideoConcatGraph(await Promise.all(inputPaths.map((inputPath) => probeMediaFile(inputPath))));
    const buffer = await runFfmpeg(inputPaths, outputPath, {
      outputArgs: ['-filter_complex', filter, ...outputArgs],
      timeoutMs: TIMEOUT_MS,
      maxOutputBytes: MAX_OUTPUT_BYTES,
    });
    return { buffer, contentType, extension };
  });
}

export interface ConcatGraph {
  filter: string;
  outputArgs: string[];
  contentType: string;
  extension: string;
}

const MP4_OUTPUT_ARGS = [...MP4_VIDEO_ARGS, ...MP4_FILE_ARGS];
// Formato comum pra todo segmento de áudio do concat (inclusive o silêncio
// gerado), senão o ffmpeg recusa segmentos com taxa/canais diferentes.
const AUDIO_NORMALIZE = 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';
const FALLBACK_FRAME_RATE = '30';

function buildAudioConcatGraph(n: number): ConcatGraph {
  return {
    filter: `${Array.from({ length: n }, (_, i) => `[${i}:a]`).join('')}concat=n=${n}:v=0:a=1[a]`,
    outputArgs: ['-map', '[a]', ...MP3_ARGS],
    contentType: 'audio/mpeg',
    extension: 'mp3',
  };
}

/** Vídeos de resoluções/fps diferentes, ou sem faixa de áudio, quebravam o
 * filtro `concat` (ADR-078). Agora todo segmento é levado ao formato do
 * primeiro vídeo: mesma resolução (encaixado, com faixas pretas se a
 * proporção for diferente), mesmo fps; quem não tem áudio ganha silêncio
 * com a própria duração. Se nenhum tiver áudio, sai sem faixa de áudio. */
export function buildVideoConcatGraph(probes: MediaProbe[]): ConcatGraph {
  const first = probes[0];
  if (probes.some((probe) => !probe.hasVideo) || !first?.width || !first.height) {
    throw new Error('Não foi possível ler a imagem de algum dos vídeos.');
  }

  // libx264 com yuv420p exige dimensões pares.
  const width = first.width - (first.width % 2);
  const height = first.height - (first.height % 2);
  const fps = first.frameRate ?? FALLBACK_FRAME_RATE;
  const withAudio = probes.some((probe) => probe.hasAudio);

  const parts: string[] = [];
  const segments: string[] = [];
  probes.forEach((probe, i) => {
    parts.push(
      `[${i}:v]scale=${width}:${height}:force_original_aspect_ratio=decrease,` +
        `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=${fps},format=yuv420p[v${i}]`,
    );
    if (!withAudio) {
      segments.push(`[v${i}]`);
      return;
    }
    if (probe.hasAudio) {
      parts.push(`[${i}:a]${AUDIO_NORMALIZE}[a${i}]`);
    } else {
      if (probe.durationSeconds === null) {
        throw new Error('Não foi possível ler a duração de algum dos vídeos.');
      }
      parts.push(`anullsrc=r=48000:cl=stereo,atrim=duration=${probe.durationSeconds.toFixed(3)}[a${i}]`);
    }
    segments.push(`[v${i}][a${i}]`);
  });

  const n = probes.length;
  parts.push(`${segments.join('')}concat=n=${n}:v=1:a=${withAudio ? 1 : 0}${withAudio ? '[v][a]' : '[v]'}`);

  return {
    filter: parts.join(';'),
    outputArgs: withAudio ? ['-map', '[v]', '-map', '[a]', '-c:a', 'aac', ...MP4_OUTPUT_ARGS] : ['-map', '[v]', ...MP4_OUTPUT_ARGS],
    contentType: 'video/mp4',
    extension: 'mp4',
  };
}
