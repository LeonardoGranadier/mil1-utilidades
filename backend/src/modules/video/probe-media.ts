import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const TIMEOUT_MS = 30_000;
const MAX_OUTPUT_BYTES = 1024 * 1024;

export interface MediaProbe {
  hasVideo: boolean;
  hasAudio: boolean;
  width: number | null;
  height: number | null;
  /** Fração no formato do ffprobe ("30/1", "30000/1001"), só se for válida. */
  frameRate: string | null;
  durationSeconds: number | null;
}

interface FfprobeOutput {
  streams?: { codec_type?: string; width?: number; height?: number; r_frame_rate?: string; duration?: string }[];
  format?: { duration?: string };
}

/** Lê resolução, fps, duração e quais faixas existem (ADR-078) — usado pra
 * juntar vídeos diferentes entre si e pra ajustar a velocidade de vídeo sem
 * áudio, que antes falhavam no filtro do ffmpeg. Lê de um arquivo, não de
 * stdin: MP4 com o índice (moov) no fim não é legível por pipe. */
export function probeMediaFile(filePath: string): Promise<MediaProbe> {
  return new Promise((resolve, reject) => {
    // Argumentos fixos + caminho gerado por nós (nunca vindo do usuário).
    const child = spawn('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', filePath]);

    const stdoutChunks: Buffer[] = [];
    let outputBytes = 0;

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('ffprobe excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stdout.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        reject(new Error('Saída do ffprobe excedeu o limite esperado'));
        return;
      }
      stdoutChunks.push(chunk);
    });

    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(`ffprobe saiu com código ${code}`));
        return;
      }
      try {
        resolve(parseProbe(JSON.parse(Buffer.concat(stdoutChunks).toString('utf-8')) as FfprobeOutput));
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  });
}

/** Mesmo que `probeMediaFile`, para quem só tem o buffer (ex.: velocidade,
 * que manda o arquivo pro ffmpeg por stdin). Arquivo temporário sempre
 * apagado no fim. */
export async function probeMediaBuffer(buffer: Buffer): Promise<MediaProbe> {
  const tempPath = path.join(tmpdir(), `probe-media-input-${randomUUID()}`);
  await writeFile(tempPath, buffer);
  try {
    return await probeMediaFile(tempPath);
  } finally {
    await unlink(tempPath).catch(() => {});
  }
}

function parseProbe(output: FfprobeOutput): MediaProbe {
  const streams = output.streams ?? [];
  const video = streams.find((stream) => stream.codec_type === 'video');
  const audio = streams.find((stream) => stream.codec_type === 'audio');

  return {
    hasVideo: video !== undefined,
    hasAudio: audio !== undefined,
    width: positiveIntegerOrNull(video?.width),
    height: positiveIntegerOrNull(video?.height),
    frameRate: validFrameRate(video?.r_frame_rate),
    durationSeconds: positiveNumberOrNull(output.format?.duration) ?? positiveNumberOrNull(video?.duration),
  };
}

function positiveIntegerOrNull(value: number | undefined): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null;
}

function positiveNumberOrNull(value: string | undefined): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

// Vai parar dentro de um filtro do ffmpeg (`fps=...`), então só aceita o
// formato numérico exato, com valores plausíveis (ffprobe às vezes devolve
// "0/0" ou taxas absurdas de arquivos malformados).
function validFrameRate(value: string | undefined): string | null {
  const match = /^(\d{1,6})\/(\d{1,6})$/.exec(value ?? '');
  if (!match) return null;
  const fps = Number(match[1]) / Number(match[2]);
  return Number.isFinite(fps) && fps >= 1 && fps <= 120 ? value! : null;
}
