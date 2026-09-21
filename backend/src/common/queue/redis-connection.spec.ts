import { redisConnectionOptions } from './redis-connection.js';

// Bug real (achado testando contra o Redis gerenciado do Railway, que exige
// autenticação — diferente do Redis sem senha do Docker Compose local): a
// implementação original só extraía host/porta da REDIS_URL, nunca
// usuário/senha, então toda conexão falhava na autenticação e ficava
// tentando de novo pra sempre (maxRetriesPerRequest: null), travando
// qualquer requisição que dependesse da fila sem nunca dar erro visível.
describe('redisConnectionOptions', () => {
  const originalRedisUrl = process.env.REDIS_URL;

  afterEach(() => {
    process.env.REDIS_URL = originalRedisUrl;
  });

  it('extracts username and password from a REDIS_URL with credentials', () => {
    process.env.REDIS_URL = 'redis://default:s3cr3t@redis.railway.internal:6379';

    const options = redisConnectionOptions();

    expect(options.host).toBe('redis.railway.internal');
    expect(options.port).toBe(6379);
    expect(options.username).toBe('default');
    expect(options.password).toBe('s3cr3t');
  });

  it('leaves username/password undefined for a REDIS_URL without credentials (dev/Docker Compose)', () => {
    process.env.REDIS_URL = 'redis://redis:6379';

    const options = redisConnectionOptions();

    expect(options.host).toBe('redis');
    expect(options.port).toBe(6379);
    expect(options.username).toBeUndefined();
    expect(options.password).toBeUndefined();
  });

  it('defaults to redis://localhost:6379 when REDIS_URL is unset', () => {
    delete process.env.REDIS_URL;

    const options = redisConnectionOptions();

    expect(options.host).toBe('localhost');
    expect(options.port).toBe(6379);
  });

  it('enables tls for a rediss:// URL', () => {
    process.env.REDIS_URL = 'rediss://default:s3cr3t@redis.example.com:6380';

    const options = redisConnectionOptions();

    expect(options.tls).toEqual({});
  });

  it('always sets maxRetriesPerRequest to null (required by BullMQ)', () => {
    process.env.REDIS_URL = 'redis://redis:6379';

    expect(redisConnectionOptions().maxRetriesPerRequest).toBeNull();
  });
});
