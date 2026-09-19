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

  describe('convert', () => {
    it('converts a real video to WebM', async () => {
      const result = await service.convert(fakeFile(SAMPLE_VIDEO), 'webm');

      const webmSignature = Buffer.from([0x1a, 0x45, 0xdf, 0xa3]);
      expect(result.subarray(0, 4).equals(webmSignature)).toBe(true);
    });

    it('converts a real video to MP4 (fragmented, for stdout)', async () => {
      const result = await service.convert(fakeFile(SAMPLE_VIDEO), 'mp4');

      // MP4 fragmentado: mesma caixa "ftyp" no offset 4 do MP4 comum.
      expect(result.subarray(4, 8).toString('ascii')).toBe('ftyp');
    });

    it('actually applies the requested quality (different presets, different output)', async () => {
      const high = await service.convert(fakeFile(SAMPLE_VIDEO), 'mp4', 'high');
      const low = await service.convert(fakeFile(SAMPLE_VIDEO), 'mp4', 'low');

      expect(high.length).not.toBe(low.length);
    });

    it('defaults to "medium" quality when none is given', async () => {
      const withoutQuality = await service.convert(fakeFile(SAMPLE_VIDEO), 'mp4');
      const withMedium = await service.convert(fakeFile(SAMPLE_VIDEO), 'mp4', 'medium');

      // Mesmo cuidado do compress do PDF: não comparar bytes exatos (o
      // encoder pode variar levemente entre execuções), comparar tamanho.
      const sizeDiff = Math.abs(withoutQuality.length - withMedium.length);
      expect(sizeDiff).toBeLessThan(500);
    });

    it('throws a safe error for a corrupted video', async () => {
      const corrupted = Buffer.concat([Buffer.from([0x00, 0x00, 0x00, 0x20]), Buffer.from('ftypisom'), Buffer.alloc(100, 1)]);

      await expect(service.convert(fakeFile(corrupted), 'mp4')).rejects.toThrow(
        'Não foi possível converter este vídeo. Verifique se o arquivo não está corrompido.',
      );
    });
  });
});
