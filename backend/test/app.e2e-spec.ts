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
});
