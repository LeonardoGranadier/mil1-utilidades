import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { muteVideo } from './mute-video.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_VIDEO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-video.mp4'));

describe('muteVideo', () => {
  it('removes the audio track from a real video (confirmed via ffprobe, not just "no throw")', async () => {
    const muted = await muteVideo(SAMPLE_VIDEO);
    expect(muted.length).toBeGreaterThan(0);

    const tempPath = path.join(tmpdir(), `mute-test-${randomUUID()}.mp4`);
    writeFileSync(tempPath, muted);
    try {
      const streams = execFileSync('ffprobe', [
        '-v',
        'error',
        '-show_entries',
        'stream=codec_type',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        tempPath,
      ])
        .toString('utf-8')
        .trim()
        .split('\n');

      expect(streams).toEqual(['video']);
    } finally {
      unlinkSync(tempPath);
    }
  }, 30_000);
});
