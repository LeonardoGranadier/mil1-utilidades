import { spawn } from 'node:child_process';
import { Logger } from '@nestjs/common';
import { sendInput } from '../../common/process/send-input.js';

const TIMEOUT_MS = 60_000;
const MAX_OUTPUT_BYTES = 30 * 1024 * 1024;

const logger = new Logger('extractVideoFrame');

/** Extrai um frame (imagem parada) de um vídeo no instante `timestamp`
 * (segundos, ou "HH:MM:SS") via `ffmpeg` (stdin/stdout). */
export function extractVideoFrame(videoBuffer: Buffer, timestamp: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', ['-i', 'pipe:0', '-ss', timestamp, '-vframes', '1', '-f', 'image2', '-vcodec', 'png', 'pipe:1']);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Extração de frame excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída do frame excedeu o limite esperado'));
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
      const output = Buffer.concat(stdoutChunks);
      // Mesma classe de bug do Ghostscript/whisper-cli (ADR-011/ADR-012):
      // um timestamp além da duração do vídeo sai com código 0 e stdout
      // vazio, não um erro — precisa checar o tamanho da saída também.
      if (code !== 0 || output.length === 0) {
        const stderr = Buffer.concat(stderrChunks).toString('utf-8');
        logger.debug(`ffmpeg saiu com código ${code}, ${output.length} bytes: ${stderr}`);
        reject(new Error('Não foi possível extrair um frame nesse instante — verifique se ele está dentro da duração do vídeo.'));
        return;
      }
      resolve(output);
    });

    sendInput(child, videoBuffer);
  });
}
