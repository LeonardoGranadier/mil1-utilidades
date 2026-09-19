import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AudioService } from './audio.service.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
// WAV real (gerado com ffmpeg -f lavfi sine=...), 2s de tom puro.
const SAMPLE_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-audio.wav'));

function fakeFile(buffer: Buffer): Express.Multer.File {
  return { buffer, originalname: 'audio.wav', size: buffer.length, mimetype: 'audio/wav' } as Express.Multer.File;
}

describe('AudioService', () => {
  const service = new AudioService();

  it('converts a real WAV to a real MP3', async () => {
    const result = await service.convert(fakeFile(SAMPLE_AUDIO), 'mp3');

    expect(result.subarray(0, 3).toString('ascii')).toBe('ID3');
  });

  it('converts a real WAV to a real OGG', async () => {
    const result = await service.convert(fakeFile(SAMPLE_AUDIO), 'ogg');

    expect(result.subarray(0, 4).toString('ascii')).toBe('OggS');
  });

  it('converts a real WAV to WAV (re-encode)', async () => {
    const result = await service.convert(fakeFile(SAMPLE_AUDIO), 'wav');

    expect(result.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(result.subarray(8, 12).toString('ascii')).toBe('WAVE');
  });

  it('throws a safe error (no raw ffmpeg stderr) for a corrupted audio file', async () => {
    // Assinatura RIFF/WAVE válida, conteúdo garbage — ffmpeg falha ao ler o chunk "fmt ".
    const corrupted = Buffer.concat([Buffer.from('RIFF', 'ascii'), Buffer.alloc(4), Buffer.from('WAVE', 'ascii'), Buffer.alloc(100, 1)]);

    await expect(service.convert(fakeFile(corrupted), 'mp3')).rejects.toThrow(
      'Não foi possível converter este áudio. Verifique se o arquivo não está corrompido.',
    );
  });
});
