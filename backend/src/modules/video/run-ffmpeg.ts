import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Logger } from '@nestjs/common';

const logger = new Logger('ffmpeg');

/** Erro cuja mensagem pode ser mostrada a quem usa a ferramenta. */
export class MediaInputError extends Error {}

export interface FfmpegOptions {
  /** Opções antes do primeiro `-i` (ex.: `-ss`). */
  inputArgs?: string[];
  outputArgs: string[];
  timeoutMs: number;
  maxOutputBytes: number;
}

/** Vídeo que abre em qualquer navegador e celular: H.264 de 8 bits (celular
 * novo grava em 10) e índice no começo do arquivo. */
export const MP4_VIDEO_ARGS = ['-c:v', 'libx264', '-crf', '28', '-pix_fmt', 'yuv420p'];
export const MP4_FILE_ARGS = ['-movflags', '+faststart', '-f', 'mp4'];
/** `-vn`: a capa de um MP3 conta como vídeo. */
export const MP3_ARGS = ['-vn', '-c:a', 'libmp3lame', '-f', 'mp3'];
/** H.264 com `yuv420p` pede largura e altura pares. */
export const EVEN_SIZE_FILTER = 'scale=trunc(iw/2)*2:trunc(ih/2)*2';

/**
 * Grava as entradas numa pasta temporária, entrega os caminhos a `use` e
 * apaga tudo no fim. Arquivo, e não stdin: MP4 com o índice no fim (o comum
 * em celular) não é legível por pipe, e todas essas ferramentas falhavam com
 * ele (ADR-125).
 */
export async function withMediaFiles<T>(buffers: Buffer[], use: (inputPaths: string[], outputPath: string) => Promise<T>): Promise<T> {
  const directory = await mkdtemp(path.join(tmpdir(), 'media-'));
  try {
    const inputPaths = buffers.map((_, index) => path.join(directory, `input-${index}`));
    await Promise.all(buffers.map((buffer, index) => writeFile(inputPaths[index], buffer)));
    return await use(inputPaths, path.join(directory, 'output'));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

/** Roda o ffmpeg de arquivo para arquivo e devolve o resultado. Argumentos
 * fixos ou já validados: nada vem direto do usuário. */
export async function runFfmpeg(inputPaths: string[], outputPath: string, options: FfmpegOptions): Promise<Buffer> {
  const { inputArgs = [], outputArgs, timeoutMs, maxOutputBytes } = options;
  await spawnFfmpeg(
    [
      '-v',
      'error',
      '-nostdin',
      '-y',
      ...inputPaths.flatMap((inputPath, index) => ['-protocol_whitelist', 'file', ...(index === 0 ? inputArgs : []), '-i', inputPath]),
      ...outputArgs,
      // Para de gravar ao chegar no limite; o tamanho é conferido abaixo.
      '-fs',
      String(maxOutputBytes),
      outputPath,
    ],
    timeoutMs,
  );

  // Sem nada para gravar, algumas versões do ffmpeg nem criam o arquivo.
  const size = await stat(outputPath).then((info) => info.size, () => 0);
  if (size === 0) throw new Error('ffmpeg terminou sem gravar nada');
  if (size >= maxOutputBytes) throw new MediaInputError('O resultado ficou grande demais. Tente um arquivo menor ou um trecho mais curto.');
  return readFile(outputPath);
}

function spawnFfmpeg(args: string[], timeoutMs: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    const stderrChunks: Buffer[] = [];
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new MediaInputError('O processamento demorou demais. Tente um arquivo menor ou um trecho mais curto.'));
    }, timeoutMs);

    child.stderr.on('data', (chunk: Buffer) => stderrChunks.push(chunk));
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) {
        resolve();
        return;
      }
      const stderr = Buffer.concat(stderrChunks).toString('utf-8');
      logger.debug(`ffmpeg saiu com código ${code}: ${stderr}`);
      reject(new Error(`ffmpeg saiu com código ${code}: ${stderr}`));
    });
  });
}

/** Mensagem para o usuário: a do próprio erro, quando foi escrita para ele,
 * ou a genérica da ferramenta. */
export function mediaErrorMessage(error: unknown, fallback: string): string {
  return error instanceof MediaInputError ? error.message : fallback;
}
