import { MP3_ARGS, runFfmpeg, withMediaFiles } from '../video/run-ffmpeg.js';

const TIMEOUT_MS = 60_000;
const MAX_OUTPUT_BYTES = 100 * 1024 * 1024; // WAV (PCM não comprimido) pode ser grande

export type AudioTargetFormat = 'mp3' | 'wav' | 'ogg';

const FORMAT_ARGS: Record<AudioTargetFormat, string[]> = {
  mp3: MP3_ARGS,
  wav: ['-vn', '-f', 'wav'],
  ogg: ['-vn', '-c:a', 'libvorbis', '-f', 'ogg'],
};

/** Converte um áudio para o formato pedido. */
export function convertAudio(audioBuffer: Buffer, format: AudioTargetFormat): Promise<Buffer> {
  return withMediaFiles([audioBuffer], (inputPaths, outputPath) =>
    runFfmpeg(inputPaths, outputPath, { outputArgs: FORMAT_ARGS[format], timeoutMs: TIMEOUT_MS, maxOutputBytes: MAX_OUTPUT_BYTES }),
  );
}
