import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

interface GeneratedVideoOptions {
  width: number;
  height: number;
  seconds: number;
  fps?: number;
  withAudio?: boolean;
}

/** MP4 de teste gerado na hora com o ffmpeg real (padrão de cores + tom),
 * pra cobrir combinações (resolução, fps, sem áudio) sem versionar um
 * binário por caso em `test/fixtures`. */
export function generateVideo({ width, height, seconds, fps = 25, withAudio = true }: GeneratedVideoOptions): Buffer {
  const outputPath = path.join(tmpdir(), `generated-video-${randomUUID()}.mp4`);
  const audioInput = withAudio ? ['-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=44100'] : [];
  try {
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-f',
      'lavfi',
      '-i',
      `testsrc=size=${width}x${height}:rate=${fps}`,
      ...audioInput,
      '-t',
      String(seconds),
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      ...(withAudio ? ['-c:a', 'aac'] : []),
      outputPath,
    ]);
    return readFileSync(outputPath);
  } finally {
    try {
      unlinkSync(outputPath);
    } catch {
      // Já pode não existir se o ffmpeg falhou antes de criar o arquivo.
    }
  }
}

export interface ProbedOutput {
  durationSeconds: number;
  width: number | null;
  height: number | null;
  hasAudio: boolean;
}

/** Lê o resultado de verdade com o ffprobe (independente do código testado). */
export function probeOutput(buffer: Buffer, extension: string): ProbedOutput {
  const tempPath = path.join(tmpdir(), `probe-output-${randomUUID()}.${extension}`);
  writeFileSync(tempPath, buffer);
  try {
    const json = JSON.parse(
      execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', tempPath]).toString('utf-8'),
    ) as { streams: { codec_type: string; width?: number; height?: number }[]; format: { duration: string } };
    const video = json.streams.find((stream) => stream.codec_type === 'video');
    return {
      durationSeconds: Number(json.format.duration),
      width: video?.width ?? null,
      height: video?.height ?? null,
      hasAudio: json.streams.some((stream) => stream.codec_type === 'audio'),
    };
  } finally {
    unlinkSync(tempPath);
  }
}
