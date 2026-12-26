import { spawn } from 'node:child_process';
import { Logger } from '@nestjs/common';
import { detectMediaType } from '../../common/validators/detect-media-type.js';
import { sendInput } from '../../common/process/send-input.js';

const TIMEOUT_MS = 120_000;
const MAX_OUTPUT_BYTES = 200 * 1024 * 1024;

const logger = new Logger('trimMedia');

export interface TrimResult {
  buffer: Buffer;
  contentType: string;
  extension: string;
}

// `-ss`/`-to` DEPOIS de `-i` (não antes): a entrada vem por stdin (pipe:0,
// não seekável), então o ffmpeg precisa decodificar até o ponto de corte
// em vez de pular direto — mais lento pra offsets grandes, mas é a única
// forma que funciona com entrada em pipe (mesma razão de `-ss` não poder
// ficar antes de `-i` em nenhum outro comando deste projeto).
function buildArgs(kind: 'audio' | 'video', start: string, end: string): { args: string[]; contentType: string; extension: string } {
  if (kind === 'video') {
    return {
      args: [
        '-ss',
        start,
        '-to',
        end,
        '-c:v',
        'libx264',
        '-crf',
        '28',
        '-c:a',
        'aac',
        '-movflags',
        'frag_keyframe+empty_moov',
        '-f',
        'mp4',
        'pipe:1',
      ],
      contentType: 'video/mp4',
      extension: 'mp4',
    };
  }

  return {
    args: ['-ss', start, '-to', end, '-acodec', 'libmp3lame', '-f', 'mp3', 'pipe:1'],
    contentType: 'audio/mpeg',
    extension: 'mp3',
  };
}

/** Corta um trecho de áudio ou vídeo (`start`/`end` em segundos, aceita
 * formato "HH:MM:SS" também — o próprio ffmpeg entende os dois). Detecta
 * o tipo pelo conteúdo real do arquivo (não extensão/mimetype). */
export function trimMedia(mediaBuffer: Buffer, start: string, end: string): Promise<TrimResult> {
  const detected = detectMediaType(mediaBuffer);
  if (!detected) {
    return Promise.reject(new Error('Arquivo não reconhecido como um áudio ou vídeo válido.'));
  }

  const { args, contentType, extension } = buildArgs(detected.kind, start, end);

  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', ['-i', 'pipe:0', ...args]);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Corte de mídia excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída do corte excedeu o limite esperado'));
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

    sendInput(child, mediaBuffer);
  });
}
