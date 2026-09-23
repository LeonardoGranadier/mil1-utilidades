import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Logger } from '@nestjs/common';
import { detectMediaType } from '../../common/validators/detect-media-type.js';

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
    return await runFfmpegConcat(tempPaths, kind);
  } finally {
    await Promise.all(tempPaths.map((tempPath) => unlink(tempPath).catch(() => {})));
  }
}

function runFfmpegConcat(inputPaths: string[], kind: 'audio' | 'video'): Promise<MergeResult> {
  const n = inputPaths.length;
  const inputArgs = inputPaths.flatMap((inputPath) => ['-i', inputPath]);

  const filter =
    kind === 'video'
      ? `${inputPaths.map((_, i) => `[${i}:v][${i}:a]`).join('')}concat=n=${n}:v=1:a=1[v][a]`
      : `${inputPaths.map((_, i) => `[${i}:a]`).join('')}concat=n=${n}:v=0:a=1[a]`;

  const outputArgs =
    kind === 'video'
      ? ['-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '28', '-c:a', 'aac', '-movflags', 'frag_keyframe+empty_moov', '-f', 'mp4', 'pipe:1']
      : ['-map', '[a]', '-acodec', 'libmp3lame', '-f', 'mp3', 'pipe:1'];

  const contentType = kind === 'video' ? 'video/mp4' : 'audio/mpeg';
  const extension = kind === 'video' ? 'mp4' : 'mp3';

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
