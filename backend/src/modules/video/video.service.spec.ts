import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VideoService } from './video.service.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
// Vídeo real (gerado com ffmpeg -f lavfi), com trilhas de vídeo e áudio.
const SAMPLE_VIDEO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-video.mp4'));

function fakeFile(buffer: Buffer): Express.Multer.File {
  return { buffer, originalname: 'video.mp4', size: buffer.length, mimetype: 'video/mp4' } as Express.Multer.File;
}

describe('VideoService', () => {
  const service = new VideoService();

  it('extracts a real MP3 audio track from a real video', async () => {
    const result = await service.extractAudio(fakeFile(SAMPLE_VIDEO));

    // Assinatura MP3: "ID3" (com tag) ou frame sync 0xFFFB/0xFFFA (sem tag).
    const startsWithId3 = result.subarray(0, 3).toString('ascii') === 'ID3';
    const startsWithFrameSync = result[0] === 0xff && (result[1] & 0xe0) === 0xe0;
    expect(startsWithId3 || startsWithFrameSync).toBe(true);
  });

  it('throws a safe error (no raw ffmpeg stderr) for a corrupted video', async () => {
    // Assinatura MP4 válida, conteúdo garbage — ffmpeg falha ao ler o moov atom.
    const corrupted = Buffer.concat([Buffer.from([0x00, 0x00, 0x00, 0x20]), Buffer.from('ftypisom'), Buffer.alloc(100, 1)]);

    await expect(service.extractAudio(fakeFile(corrupted))).rejects.toThrow(
      'Não foi possível extrair o áudio deste vídeo. Verifique se o arquivo não está corrompido e se possui trilha de áudio.',
    );
  });
});
