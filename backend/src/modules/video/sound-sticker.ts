import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Logger } from '@nestjs/common';
import { detectImageType } from '../../common/validators/detect-image-type.js';
import { probeMediaFile } from './probe-media.js';

const TIMEOUT_MS = 60_000;
const SIZE = 640;
const FPS = 25;
// Imagem de poucos KB pode declarar dimensões gigantes e estourar a memória
// ao ser decodificada. 50 megapixels cobre qualquer câmera de celular comum.
const MAX_IMAGE_PIXELS = 50_000_000;

export const MIN_STICKER_SECONDS = 1;
export const MAX_STICKER_SECONDS = 10;

const logger = new Logger('createSoundSticker');

/** Erro cuja mensagem pode ser mostrada a quem usa a ferramenta. */
export class SoundStickerInputError extends Error {}

// O demuxer é escolhido por nós, a partir da assinatura do arquivo.
const IMAGE_DEMUXERS = { 'image/jpeg': 'jpeg_pipe', 'image/png': 'png_pipe', 'image/webp': 'webp_pipe' } as const;

/** Junta uma imagem parada e um trecho de áudio em um MP4 quadrado e curto
 * (ADR-099), para usar no "Criar figurinha" do WhatsApp. H.264 + AAC com o
 * índice no começo: é o que a galeria do celular abre sem conversão. */
export async function createSoundSticker(image: Buffer, audio: Buffer, start: number, duration: number): Promise<Buffer> {
  const imageType = detectImageType(image);
  if (!imageType || !(imageType in IMAGE_DEMUXERS)) {
    throw new SoundStickerInputError('Envie uma imagem JPG, PNG ou WebP.');
  }
  const demuxer = IMAGE_DEMUXERS[imageType as keyof typeof IMAGE_DEMUXERS];

  const dir = await mkdtemp(path.join(tmpdir(), 'sound-sticker-'));
  try {
    const imagePath = path.join(dir, 'image');
    const audioPath = path.join(dir, 'audio');
    const outputPath = path.join(dir, 'output.mp4');
    await Promise.all([writeFile(imagePath, image), writeFile(audioPath, audio)]);

    const { hasAudio, durationSeconds } = await probeMediaFile(audioPath);
    if (!hasAudio) throw new Error('Arquivo sem faixa de áudio');
    if (durationSeconds !== null && start >= durationSeconds) {
      throw new SoundStickerInputError('O início escolhido passa do fim do áudio.');
    }
    // Áudio mais curto que o pedido: o vídeo acaba junto com ele.
    const seconds = durationSeconds === null ? duration : Math.min(duration, durationSeconds - start);

    await runFfmpeg([
      '-v', 'error', '-nostdin', '-y',
      '-max_pixels', String(MAX_IMAGE_PIXELS), '-f', demuxer, '-i', imagePath,
      '-ss', start.toFixed(3), '-i', audioPath,
      '-filter_complex',
      // Fundo branco: o vídeo não tem transparência.
      `[0:v]scale=${SIZE}:${SIZE}:force_original_aspect_ratio=decrease,format=rgba[image];` +
        `color=white:s=${SIZE}x${SIZE}:r=${FPS}[background];` +
        `[background][image]overlay=(W-w)/2:(H-h)/2,setsar=1,scale=out_range=tv,format=yuv420p[v]`,
      '-map', '[v]', '-map', '1:a:0', '-map_metadata', '-1',
      '-t', seconds.toFixed(3),
      // Faixa de cor comum de vídeo: JPEG usa a completa, que alguns celulares mostram errado.
      '-color_range', 'tv',
      '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'stillimage', '-crf', '20',
      '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2',
      '-movflags', '+faststart', '-f', 'mp4', outputPath,
    ]);
    return await readFile(outputPath);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    const stderrChunks: Buffer[] = [];
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Criação da figurinha com som excedeu o tempo limite'));
    }, TIMEOUT_MS);

    child.stderr.on('data', (chunk: Buffer) => stderrChunks.push(chunk));
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) {
        resolve();
        return;
      }
      const stderr = Buffer.concat(stderrChunks).toString('utf-8');
      logger.debug(`ffmpeg saiu com código ${code}: ${stderr}`);
      reject(new Error(`ffmpeg saiu com código ${code}: ${stderr}`));
    });
  });
}
