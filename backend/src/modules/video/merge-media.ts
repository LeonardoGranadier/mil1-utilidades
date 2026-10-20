import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Logger } from '@nestjs/common';
import { detectMediaType } from '../../common/validators/detect-media-type.js';
import { probeMediaFile, type MediaProbe } from './probe-media.js';

const TIMEOUT_MS = 180_000;
const MAX_OUTPUT_BYTES = 300 * 1024 * 1024;

const logger = new Logger('mergeMedia');

export interface MergeResult {
  buffer: Buffer;
  contentType: string;
  extension: string;
}

/** Junta 2+ arquivos de áudio OU vídeo (todos do mesmo tipo — misturar os
 * dois não faz sentido, rejeitado com uma mensagem clara). Diferente de
 * `trimMedia`/`speedMedia`, o filtro `concat` do ffmpeg precisa de
 * arquivos de verdade (múltiplos `-i`), não dá pra fazer só com stdin —
 * únicas funções deste módulo que tocam disco por conta própria (a fila
 * em si, `HeavyMultiFileJobQueue`, já escreve arquivos de entrada por
 * outro motivo — resiliência entre enfileirar e processar — mas essa
 * escrita aqui é específica da chamada ao ffmpeg, e é sempre limpa antes
 * de retornar). */
export async function mergeMedia(buffers: Buffer[]): Promise<MergeResult> {
  if (buffers.length < 2) {
    throw new Error('Envie pelo menos 2 arquivos para juntar.');
  }

  const detections = buffers.map((buffer) => detectMediaType(buffer));
  if (detections.some((d) => d === null)) {
    throw new Error('Algum arquivo não foi reconhecido como um áudio ou vídeo válido.');
  }

  const kinds = new Set(detections.map((d) => d!.kind));
  if (kinds.size > 1) {
    throw new Error('Todos os arquivos precisam ser do mesmo tipo (só áudios, ou só vídeos) para serem juntados.');
  }

  const kind = detections[0]!.kind;
  const tempPaths = await Promise.all(
    buffers.map(async (buffer, index) => {
      const tempPath = path.join(tmpdir(), `merge-media-input-${randomUUID()}-${index}`);
      await writeFile(tempPath, buffer);
      return tempPath;
    }),
  );

  try {
    if (kind === 'audio') {
      return await runFfmpegConcat(tempPaths, buildAudioConcatGraph(tempPaths.length));
    }
    const probes = await Promise.all(tempPaths.map((tempPath) => probeMediaFile(tempPath)));
    return await runFfmpegConcat(tempPaths, buildVideoConcatGraph(probes));
  } finally {
    await Promise.all(tempPaths.map((tempPath) => unlink(tempPath).catch(() => {})));
  }
}

export interface ConcatGraph {
  filter: string;
  outputArgs: string[];
  contentType: string;
  extension: string;
}

const MP4_OUTPUT_ARGS = ['-c:v', 'libx264', '-crf', '28', '-movflags', 'frag_keyframe+empty_moov', '-f', 'mp4', 'pipe:1'];
// Formato comum pra todo segmento de áudio do concat (inclusive o silêncio
// gerado), senão o ffmpeg recusa segmentos com taxa/canais diferentes.
const AUDIO_NORMALIZE = 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';
const FALLBACK_FRAME_RATE = '30';

function buildAudioConcatGraph(n: number): ConcatGraph {
  return {
    filter: `${Array.from({ length: n }, (_, i) => `[${i}:a]`).join('')}concat=n=${n}:v=0:a=1[a]`,
    outputArgs: ['-map', '[a]', '-acodec', 'libmp3lame', '-f', 'mp3', 'pipe:1'],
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

function runFfmpegConcat(inputPaths: string[], graph: ConcatGraph): Promise<MergeResult> {
  const inputArgs = inputPaths.flatMap((inputPath) => ['-i', inputPath]);
  const { filter, outputArgs, contentType, extension } = graph;

  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', [...inputArgs, '-filter_complex', filter, ...outputArgs]);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('União de mídia excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída da união excedeu o limite esperado'));
        return;
      }
      stdoutChunks.push(chunk);
    });
    child.stderr.on('data', (chunk: Buffer) => stderrChunks.push(chunk));

    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        const stderr = Buffer.concat(stderrChunks).toString('utf-8');
        logger.debug(`ffmpeg saiu com código ${code}: ${stderr}`);
        reject(new Error(`ffmpeg saiu com código ${code}: ${stderr}`));
        return;
      }
      resolve({ buffer: Buffer.concat(stdoutChunks), contentType, extension });
    });
  });
}
