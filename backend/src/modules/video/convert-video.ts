import { EVEN_SIZE_FILTER, MP4_FILE_ARGS, MP4_VIDEO_ARGS, runFfmpeg, withMediaFiles } from './run-ffmpeg.js';

// Transcodificação de vídeo é bem mais pesada que extrair áudio — timeout
// maior. Ponto de partida (SKILL.md §95); ajustar com uso real.
const TIMEOUT_MS = 300_000;
const MAX_OUTPUT_BYTES = 300 * 1024 * 1024;

export type VideoTargetFormat = 'mp4' | 'webm';
export type VideoQuality = 'low' | 'medium' | 'high';

// CRF: menor = mais qualidade/maior arquivo, maior = menos qualidade/menor
// arquivo. Escalas de libx264 e libvpx não são diretamente comparáveis,
// mas seguem a mesma lógica dentro de cada codec.
const X264_CRF: Record<VideoQuality, number> = { high: 18, medium: 28, low: 35 };
const VP8_CRF: Record<VideoQuality, number> = { high: 22, medium: 30, low: 40 };

function buildArgs(format: VideoTargetFormat, quality: VideoQuality): string[] {
  if (format === 'mp4') {
    // O segundo `-crf` vale sobre o padrão de MP4_VIDEO_ARGS.
    return ['-vf', EVEN_SIZE_FILTER, ...MP4_VIDEO_ARGS, '-crf', String(X264_CRF[quality]), '-c:a', 'aac', ...MP4_FILE_ARGS];
  }
  return ['-c:v', 'libvpx', '-crf', String(VP8_CRF[quality]), '-b:v', '0', '-c:a', 'libopus', '-f', 'webm'];
}

/** Converte/recomprime um vídeo. */
export function convertVideo(videoBuffer: Buffer, format: VideoTargetFormat, quality: VideoQuality): Promise<Buffer> {
  return withMediaFiles([videoBuffer], (inputPaths, outputPath) =>
    runFfmpeg(inputPaths, outputPath, { outputArgs: buildArgs(format, quality), timeoutMs: TIMEOUT_MS, maxOutputBytes: MAX_OUTPUT_BYTES }),
  );
}
