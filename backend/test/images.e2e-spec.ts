import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module.js';
import { AllExceptionsFilter } from './../src/common/filters/all-exceptions.filter.js';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('Images upload (e2e)', () => {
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

  it('accepts a valid PNG (real magic bytes)', () => {
    return request(app.getHttpServer())
      .post('/api/v1/images/upload')
      .attach('file', Buffer.concat([PNG_SIGNATURE, Buffer.from('resto do arquivo')]), {
        filename: 'foto.png',
        contentType: 'image/png',
      })
      .expect(201)
      .expect(({ body }) => {
        if (body.detectedType !== 'image/png') {
          throw new Error(`expected detectedType image/png, got ${body.detectedType}`);
        }
      });
  });

  it('rejects a text file pretending to be a PNG (spoofed extension + Content-Type)', () => {
    return request(app.getHttpServer())
      .post('/api/v1/images/upload')
      .attach('file', Buffer.from('isto não é uma imagem'), {
        filename: 'fake.png',
        contentType: 'image/png',
      })
      .expect(400);
  });

  it('returns 400 (not 500) for the wrong form field name', () => {
    return request(app.getHttpServer())
      .post('/api/v1/images/upload')
      .attach('arquivo', PNG_SIGNATURE, { filename: 'foto.png', contentType: 'image/png' })
      .expect(400);
  });

  it('returns 400 when no file is sent', () => {
    return request(app.getHttpServer()).post('/api/v1/images/upload').expect(400);
  });
});
