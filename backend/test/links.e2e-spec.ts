import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';

describe('Links (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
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
  });

  it('creates a short link and redirects to the original URL', async () => {
    const createResponse = await request(app.getHttpServer())
      .post('/api/v1/links')
      .send({ url: 'https://example.com/e2e-test' })
      .expect(201);

    const { code } = createResponse.body as { code: string };
    expect(code).toMatch(/^[A-Za-z0-9]{7}$/);

    await request(app.getHttpServer())
      .get(`/api/v1/links/${code}`)
      .expect(302)
      .expect('Location', 'https://example.com/e2e-test');
  });

  it('rejects an invalid URL with a Portuguese message', async () => {
    for (const url of ['not-a-url', 'exemplo.com', 'https://exemplo', 'javascript:alert(1)']) {
      const response = await request(app.getHttpServer()).post('/api/v1/links').send({ url }).expect(400);
      expect((response.body as { message: string }).message).toBe('URL inválida. Use um endereço completo, como https://exemplo.com/pagina.');
    }
  });

  it('accepts a long URL (above the old 2084 limit) and rejects one above 8192 with its own message', async () => {
    const long = `https://exemplo.com/${'a'.repeat(3000)}`;
    await request(app.getHttpServer()).post('/api/v1/links').send({ url: long }).expect(201);

    const tooLong = `https://exemplo.com/${'a'.repeat(9000)}`;
    const response = await request(app.getHttpServer()).post('/api/v1/links').send({ url: tooLong }).expect(400);
    expect((response.body as { message: string }).message).toBe('A URL é longa demais (máximo de 8192 caracteres).');
  });

  it('rejects a missing or non-string URL in Portuguese', async () => {
    const response = await request(app.getHttpServer()).post('/api/v1/links').send({}).expect(400);
    expect((response.body as { message: string }).message).toContain('Informe a URL.');
  });

  it('rejects a URL pointing to an internal/private target (SSRF-via-redirect, ADR-018)', () => {
    return request(app.getHttpServer())
      .post('/api/v1/links')
      .send({ url: 'http://169.254.169.254/latest/meta-data/' })
      .expect(400);
  });

  it('returns 404 for an unknown code', () => {
    return request(app.getHttpServer()).get('/api/v1/links/does-not-exist').expect(404);
  });
});
