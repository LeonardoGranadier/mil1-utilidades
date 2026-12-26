import { spawn } from 'node:child_process';
import { Logger } from '@nestjs/common';
import { sendInput } from '../../common/process/send-input.js';

const TIMEOUT_MS = 60_000;
const MAX_OUTPUT_BYTES = 100 * 1024 * 1024; // WAV (PCM não comprimido) pode ser grande

const logger = new Logger('convertAudio');

export type AudioTargetFormat = 'mp3' | 'wav' | 'ogg';

const FORMAT_ARGS: Record<AudioTargetFormat, string[]> = {
  mp3: ['-acodec', 'libmp3lame', '-f', 'mp3'],
  wav: ['-f', 'wav'],
  ogg: ['-acodec', 'libvorbis', '-f', 'ogg'],
};

/**
 * Converte um áudio para o formato pedido via `ffmpeg` (stdin/stdout —
 * mesmo padrão seguro do Tesseract/Ghostscript/extractAudioFromVideo).
 */
export function convertAudio(audioBuffer: Buffer, format: AudioTargetFormat): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', ['-i', 'pipe:0', ...FORMAT_ARGS[format], 'pipe:1']);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Conversão de áudio excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída da conversão excedeu o limite esperado'));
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

    sendInput(child, audioBuffer);
  });
}
