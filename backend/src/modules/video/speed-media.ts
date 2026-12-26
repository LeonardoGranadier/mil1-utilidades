import { spawn } from 'node:child_process';
import { Logger } from '@nestjs/common';
import { detectMediaType } from '../../common/validators/detect-media-type.js';
import { probeMediaBuffer } from './probe-media.js';
import { sendInput } from '../../common/process/send-input.js';

const TIMEOUT_MS = 180_000;
const MAX_OUTPUT_BYTES = 300 * 1024 * 1024;

const logger = new Logger('speedMedia');

export interface SpeedResult {
  buffer: Buffer;
  contentType: string;
  extension: string;
}

// O filtro `atempo` do ffmpeg só aceita um fator entre 0.5 e 2.0 numa
// única instância (fora disso precisaria encadear vários atempo em
// sequência) — a validação do DTO já restringe a esse intervalo, então
// isso nunca deveria disparar; existe só como defesa em profundidade.
export const MIN_SPEED = 0.5;
export const MAX_SPEED = 2.0;

function buildArgs(
  kind: 'audio' | 'video',
  factor: number,
  videoHasAudio: boolean,
): { args: string[]; contentType: string; extension: string } {
  // Vídeo sem faixa de áudio (ADR-078): `[0:a]` não existe e quebrava o
  // filtro — nesse caso só a imagem é acelerada e a saída fica sem áudio.
  if (kind === 'video' && !videoHasAudio) {
    return {
      args: [
        '-filter:v',
        `setpts=${1 / factor}*PTS`,
        '-an',
        '-c:v',
        'libx264',
        '-crf',
        '28',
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

  if (kind === 'video') {
    return {
      args: [
        '-filter_complex',
        `[0:v]setpts=${1 / factor}*PTS[v];[0:a]atempo=${factor}[a]`,
        '-map',
        '[v]',
        '-map',
        '[a]',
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
    args: ['-filter:a', `atempo=${factor}`, '-acodec', 'libmp3lame', '-f', 'mp3', 'pipe:1'],
    contentType: 'audio/mpeg',
    extension: 'mp3',
  };
}

/** Acelera/desacelera áudio ou vídeo (`factor` entre 0.5 e 2.0 — 0.5 =
 * metade da velocidade, 2.0 = o dobro). Detecta o tipo pelo conteúdo
 * real do arquivo. */
export async function speedMedia(mediaBuffer: Buffer, factor: number): Promise<SpeedResult> {
  if (factor < MIN_SPEED || factor > MAX_SPEED) {
    throw new Error(`O fator de velocidade deve estar entre ${MIN_SPEED} e ${MAX_SPEED}.`);
  }

  const detected = detectMediaType(mediaBuffer);
  if (!detected) {
    throw new Error('Arquivo não reconhecido como um áudio ou vídeo válido.');
  }

  const videoHasAudio = detected.kind === 'video' ? (await probeMediaBuffer(mediaBuffer)).hasAudio : false;
  const { args, contentType, extension } = buildArgs(detected.kind, factor, videoHasAudio);

  return runFfmpeg(mediaBuffer, args, contentType, extension);
}

function runFfmpeg(mediaBuffer: Buffer, args: string[], contentType: string, extension: string): Promise<SpeedResult> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', ['-i', 'pipe:0', ...args]);

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Ajuste de velocidade excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída do ajuste de velocidade excedeu o limite esperado'));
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
