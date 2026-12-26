import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { withMediaFiles } from '../video/run-ffmpeg.js';

const run = promisify(execFile);
const TIMEOUT_MS = 30_000;

/** Duração em segundos, percorrendo o arquivo inteiro sem decodificar. A
 * duração do cabeçalho pode faltar ou estar errada, e o custo da transcrição
 * é por minuto (ADR-126). */
export function measureAudioSeconds(audio: Buffer): Promise<number> {
  return withMediaFiles([audio], async ([inputPath]) => {
    const { stdout } = await run(
      'ffmpeg',
      ['-v', 'error', '-nostdin', '-nostats', '-protocol_whitelist', 'file,pipe', '-i', inputPath, '-map', '0:a:0', '-c', 'copy', '-progress', 'pipe:1', '-f', 'null', '/dev/null'],
      { timeout: TIMEOUT_MS, killSignal: 'SIGKILL' },
    );
    const seconds = Number([...stdout.matchAll(/^out_time_us=(\d+)$/gm)].at(-1)?.[1]) / 1_000_000;
    if (!(seconds > 0)) throw new Error('Não foi possível medir a duração do áudio');
    return seconds;
  });
}
