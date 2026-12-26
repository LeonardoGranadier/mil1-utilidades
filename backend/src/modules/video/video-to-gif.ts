import { spawn } from 'node:child_process';
import { Logger } from '@nestjs/common';
import { sendInput } from '../../common/process/send-input.js';

const TIMEOUT_MS = 120_000;
const MAX_OUTPUT_BYTES = 100 * 1024 * 1024;

const logger = new Logger('videoToGif');

// 10fps e largura máxima de 480px: GIF sem esses limites fica enorme (cada
// frame é essencially uma imagem nova) — valores comuns em conversores de
// vídeo-para-GIF, testados e mantêm qualidade razoável com arquivo viável.
const MAX_WIDTH = 480;
const FPS = 10;

/** Converte vídeo em GIF animado via `ffmpeg` (stdin/stdout). */
export function videoToGif(videoBuffer: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', [
      '-i',
      'pipe:0',
      '-vf',
      `fps=${FPS},scale=${MAX_WIDTH}:-1:flags=lanczos`,
      '-f',
      'gif',
      'pipe:1',
    ]);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Conversão para GIF excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída do GIF excedeu o limite esperado'));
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
      resolve(Buffer.concat(stdoutChunks));
    });

    sendInput(child, videoBuffer);
  });
}
