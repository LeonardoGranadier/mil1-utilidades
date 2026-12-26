import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Redis } from 'ioredis';
import { clientIp } from '../../common/client-ip.js';
import { redisConnectionOptions } from '../../common/queue/redis-connection.js';
import { measureAudioSeconds } from './measure-audio.js';
import { TranscriptionLimitService } from './transcription-limit.service.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const AUDIO = readFileSync(path.resolve(currentDir, '../../../test/fixtures/sample-audio.wav')); // 2s
/** WAV mudo de 8 bits a 1000 Hz: 1 kB por segundo, montado na hora. */
function silence(seconds: number): Buffer {
  const size = seconds * 1000;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + size, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(1000, 24);
  header.writeUInt32LE(1000, 28);
  header.writeUInt16LE(1, 32);
  header.writeUInt16LE(8, 34);
  header.write('data', 36);
  header.writeUInt32LE(size, 40);
  return Buffer.concat([header, Buffer.alloc(size, 128)]);
}

describe('clientIp', () => {
  it.each([
    [{ 'x-real-ip': '203.0.113.7' }, '203.0.113.7'],
    [{ 'x-real-ip': '2001:db8::1' }, '2001:db8::1'],
    [{ 'x-real-ip': 'texto' }, '10.0.0.1'],
    [{ 'x-forwarded-for': '198.51.100.9' }, '10.0.0.1'],
    [{}, '10.0.0.1'],
  ])('%j', (headers, expected) => {
    expect(clientIp({ headers, ip: '10.0.0.1' })).toBe(expected);
  });
});

it('measures the real length of the audio', async () => {
  expect(await measureAudioSeconds(AUDIO)).toBeCloseTo(2, 1);
  expect(await measureAudioSeconds(silence(90))).toBeCloseTo(90, 0);
  await expect(measureAudioSeconds(Buffer.from('texto'))).rejects.toThrow();
});

// Precisa de um Redis real em REDIS_URL, como as filas.
describe('TranscriptionLimitService', () => {
  const redis = new Redis(redisConnectionOptions());
  const services: TranscriptionLimitService[] = [];
  const create = (perHour: number, minutesPerDay: number) => {
    vi.stubEnv('TRANSCRIPTION_MAX_PER_HOUR', String(perHour));
    vi.stubEnv('TRANSCRIPTION_MAX_MINUTES_PER_DAY', String(minutesPerDay));
    const service = new TranscriptionLimitService();
    services.push(service);
    return service;
  };
  const clearDay = async () => {
    const keys = await redis.keys('limit:transcription:day:*');
    if (keys.length > 0) await redis.del(...keys);
  };

  beforeEach(clearDay);
  afterAll(async () => {
    await clearDay();
    services.forEach((service) => service.onModuleDestroy());
    redis.disconnect();
    vi.unstubAllEnvs();
  });

  it('limits each visitor, not the others, and survives a restart', async () => {
    const [ana, bia] = [randomUUID(), randomUUID()];
    const service = create(2, 300);
    await service.reserve(ana, AUDIO);
    await service.reserve(ana, AUDIO);
    await expect(service.reserve(ana, AUDIO)).rejects.toThrow('Você já usou as 2 transcrições e legendas desta hora. Tente de novo em 60 min.');
    await expect(create(2, 300).reserve(ana, AUDIO)).rejects.toMatchObject({ status: 429 });
    await expect(service.reserve(bia, AUDIO)).resolves.toBeUndefined();
  });

  it('holds the limit when requests arrive together', async () => {
    const service = create(3, 300);
    const visitor = randomUUID();
    const results = await Promise.allSettled(Array.from({ length: 10 }, () => service.reserve(visitor, AUDIO)));
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(3);
  });

  it('stops at the daily minutes, still accepting audio that fits', async () => {
    const service = create(5, 1);
    await service.reserve(randomUUID(), silence(50));
    await expect(service.reserve(randomUUID(), silence(30))).rejects.toThrow('O limite diário de transcrições do site foi atingido.');
    await expect(service.reserve(randomUUID(), AUDIO)).resolves.toBeUndefined();
  });

  it('refuses long or unreadable audio without spending an attempt', async () => {
    const service = create(1, 300);
    const visitor = randomUUID();
    await expect(service.reserve(visitor, silence(3700))).rejects.toThrow('O áudio passa de 60 minutos');
    await expect(service.reserve(visitor, Buffer.from('texto'))).rejects.toThrow('Não foi possível ler este áudio.');
    await expect(service.reserve(visitor, AUDIO)).resolves.toBeUndefined();
  });
});
