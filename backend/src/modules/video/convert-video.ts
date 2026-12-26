import { spawn } from 'node:child_process';
import { Logger } from '@nestjs/common';
import { sendInput } from '../../common/process/send-input.js';

// Transcodificação de vídeo é bem mais pesada que extrair áudio — timeout
// maior. Ponto de partida (SKILL.md §95); ajustar com uso real.
const TIMEOUT_MS = 300_000;
const MAX_OUTPUT_BYTES = 300 * 1024 * 1024;

const logger = new Logger('convertVideo');

export type VideoTargetFormat = 'mp4' | 'webm';
export type VideoQuality = 'low' | 'medium' | 'high';

// CRF: menor = mais qualidade/maior arquivo, maior = menos qualidade/menor
// arquivo. Escalas de libx264 e libvpx não são diretamente comparáveis,
// mas seguem a mesma lógica dentro de cada codec.
const X264_CRF: Record<VideoQuality, number> = { high: 18, medium: 28, low: 35 };
const VP8_CRF: Record<VideoQuality, number> = { high: 22, medium: 30, low: 40 };

function buildArgs(format: VideoTargetFormat, quality: VideoQuality): string[] {
  if (format === 'mp4') {
    return [
      '-c:v',
      'libx264',
      '-crf',
      String(X264_CRF[quality]),
      '-c:a',
      'aac',
      // MP4 padrão exige um stream de saída seekável para escrever o moov
      // atom no final; "frag_keyframe+empty_moov" permite escrever em
      // stdout (confirmado testando: sem isso, "muxer does not support
      // non seekable output").
      '-movflags',
      'frag_keyframe+empty_moov',
      '-f',
      'mp4',
      'pipe:1',
    ];
  }

  return ['-c:v', 'libvpx', '-crf', String(VP8_CRF[quality]), '-b:v', '0', '-c:a', 'libopus', '-f', 'webm', 'pipe:1'];
}

/**
 * Converte/recomprime um vídeo via `ffmpeg` (stdin/stdout — mesmo padrão
 * seguro do Tesseract/Ghostscript/extractAudioFromVideo).
 */
export function convertVideo(videoBuffer: Buffer, format: VideoTargetFormat, quality: VideoQuality): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', ['-i', 'pipe:0', ...buildArgs(format, quality)]);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Conversão de vídeo excedeu o tempo limite'));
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

    sendInput(child, videoBuffer);
  });
}
