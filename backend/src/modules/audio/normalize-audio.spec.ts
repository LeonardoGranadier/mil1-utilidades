import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeAudio } from './normalize-audio.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-audio.wav'));

describe('normalizeAudio', () => {
  it('normalizes the volume of a real audio file and returns a real MP3', async () => {
    const normalized = await normalizeAudio(SAMPLE_AUDIO);

    expect(normalized.length).toBeGreaterThan(0);
    // Assinatura de frame MP3 (0xFF 0xEx) ou tag ID3.
    const first3 = normalized.subarray(0, 3).toString('ascii');
    const isId3 = first3 === 'ID3';
    const isFrameSync = normalized[0] === 0xff && (normalized[1] & 0xe0) === 0xe0;
    expect(isId3 || isFrameSync).toBe(true);
  }, 30_000);

  it('throws for a corrupted audio file', async () => {
    await expect(normalizeAudio(Buffer.from('not a real audio file'))).rejects.toThrow();
  }, 15_000);
});
