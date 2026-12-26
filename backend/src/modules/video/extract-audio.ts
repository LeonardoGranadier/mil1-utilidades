import { spawn } from 'node:child_process';
import { Logger } from '@nestjs/common';
import { sendInput } from '../../common/process/send-input.js';

// Vídeo pode demorar mais para processar que OCR/PDF — timeout maior.
const TIMEOUT_MS = 120_000;
const MAX_OUTPUT_BYTES = 50 * 1024 * 1024;

const logger = new Logger('extractAudioFromVideo');

/**
 * Extrai a trilha de áudio de um vídeo como MP3, via `ffmpeg` (stdin/stdout
 * — mesmo padrão seguro do Tesseract/Ghostscript: argumentos fixos, entrada
 * nunca vira parte da linha de comando, SKILL.md §14/§71).
 */
export function extractAudioFromVideo(videoBuffer: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', [
      '-i',
      'pipe:0',
      '-vn', // descarta o vídeo, mantém só o áudio
      '-acodec',
      'libmp3lame',
      '-f',
      'mp3',
      'pipe:1',
    ]);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Extração de áudio excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída da extração de áudio excedeu o limite esperado'));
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
