import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';

describe('AppModule (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  it('/api/v1/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect(({ body }) => {
        if (body.status !== 'ok') {
          throw new Error(`expected status "ok", got "${body.status}"`);
        }
      });
  });

  it('/api/v1/rota-inexistente (GET) retorna erro padronizado sem stack trace', () => {
    return request(app.getHttpServer())
      .get('/api/v1/rota-inexistente')
      .expect(404)
      .expect(({ body }) => {
        if (body.statusCode !== 404) {
          throw new Error(`expected statusCode 404, got ${body.statusCode}`);
        }
        if (!body.path || !body.timestamp) {
          throw new Error('expected error body to include path and timestamp');
        }
        if ('stack' in body) {
          throw new Error('error body must not leak stack trace');
        }
      });
  });

  afterEach(async () => {
    await app.close();
  });

  describe('rate limiting (ADR-016)', () => {
    let rateLimitedApp: INestApplication<App>;

    beforeEach(async () => {
      // RATE_LIMIT_MAX é lido dentro de uma factory (ThrottlerModule.forRootAsync
      // em app.module.ts) — reavaliada a cada .compile(), então este valor baixo
      // só afeta esta app de teste, não os outros describe blocks do arquivo.
      process.env.RATE_LIMIT_MAX = '3';
      process.env.RATE_LIMIT_TTL_SECONDS = '60';

      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

      rateLimitedApp = moduleFixture.createNestApplication();
      rateLimitedApp.setGlobalPrefix('api/v1');
      rateLimitedApp.useGlobalFilters(new AllExceptionsFilter());
      await rateLimitedApp.init();
    });

    afterEach(async () => {
      await rateLimitedApp.close();
      delete process.env.RATE_LIMIT_MAX;
      delete process.env.RATE_LIMIT_TTL_SECONDS;
    });

    it('allows requests within the limit, then rejects with 429', async () => {
      for (let i = 0; i < 3; i++) {
        await request(rateLimitedApp.getHttpServer()).get('/api/v1/health').expect(200);
      }

      await request(rateLimitedApp.getHttpServer())
        .get('/api/v1/health')
        .expect(429)
        .expect(({ body }) => {
          if (body.statusCode !== 429) {
            throw new Error(`expected statusCode 429, got ${body.statusCode}`);
          }
          // ADR-092: antes, "ThrottlerException: Too Many Requests".
          if (body.message !== 'Muitas requisições em pouco tempo. Aguarde um pouco e tente de novo.') {
            throw new Error(`unexpected 429 message: ${body.message}`);
          }
        });
    });
  });
});
