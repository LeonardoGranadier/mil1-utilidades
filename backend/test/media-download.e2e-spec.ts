import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';

// Só validação e configuração: tudo aqui é recusado ANTES de chamar o
// media-api (ADR-070). O fluxo real (download de verdade) foi verificado
// manualmente contra um media-api rodando em Docker.
describe('Media download by URL (e2e)', () => {
  let app: INestApplication<App>;
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    vi.stubEnv('MEDIA_API_URL', 'http://media-api.invalid:8000/api/v1');
    vi.stubEnv('MEDIA_API_KEY', 'test-key');
    fetchSpy = vi.spyOn(globalThis, 'fetch');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    fetchSpy.mockRestore();
    vi.unstubAllEnvs();
  });

  it.each([
    [{ url: 'ftp://videos.example.com/x', mediaType: 'video' }, 'ftp'],
    [{ url: 'javascript:alert(1)', mediaType: 'video' }, 'javascript scheme'],
    [{ url: 'not a url', mediaType: 'video' }, 'invalid url'],
    [{ url: 'https://archive.org/details/x', mediaType: 'gif' }, 'invalid mediaType'],
    [{ url: 'https://archive.org/details/x', mediaType: 'video', quality: '2160' }, 'quality above 1080'],
    [{ url: 'https://archive.org/details/x', mediaType: 'video', quality: '1080p' }, 'quality with suffix'],
    [{ url: 'https://archive.org/details/x', mediaType: 'video', quality: '99' }, 'quality below 100'],
    [{ url: 'https://archive.org/details/x', mediaType: 'video', extra: 1 }, 'extra field'],
    [{ mediaType: 'video' }, 'missing url'],
  ])('POST rejects %j (%s) with 400 without calling media-api', async (body, _reason) => {
    await request(app.getHttpServer()).post('/api/v1/media/download-url').send(body).expect(400);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each([{ url: 'ftp://videos.example.com/x' }, { url: 'nope' }, {}, { url: 'https://archive.org/details/x', extra: 1 }])(
    'POST info rejects %j with 400 without calling media-api',
    async (body) => {
      await request(app.getHttpServer()).post('/api/v1/media/download-url/info').send(body).expect(400);

      expect(fetchSpy).not.toHaveBeenCalled();
    },
  );

  it.each(['not-a-uuid', '..%2F..%2Fmedia%2Finfo', '564ca6f1-2a65-148e-bafa-92e740fdf787'])(
    'GET status rejects a non-UUIDv4 jobId (%s) with 400 without calling media-api',
    async (jobId) => {
      await request(app.getHttpServer()).get(`/api/v1/media/download-url/${jobId}`).expect(400);
      await request(app.getHttpServer()).get(`/api/v1/media/download-url/${jobId}/result`).expect(400);

      expect(fetchSpy).not.toHaveBeenCalled();
    },
  );

  it('returns 503 (only this tool down) when media-api is not configured', async () => {
    vi.stubEnv('MEDIA_API_KEY', '');

    const response = await request(app.getHttpServer())
      .post('/api/v1/media/download-url/info')
      .send({ url: 'https://videos.example.com/x' })
      .expect(503);

    expect(JSON.stringify(response.body)).not.toMatch(/MEDIA_API/);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('returns 503 when media-api is unreachable', async () => {
    fetchSpy.mockRejectedValue(new TypeError('fetch failed'));

    await request(app.getHttpServer())
      .post('/api/v1/media/download-url')
      .send({ url: 'https://archive.org/details/x', mediaType: 'video' })
      .expect(503);
  });
});
