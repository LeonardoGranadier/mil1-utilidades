import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Module } from '@nestjs/common';
import type { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { SentryModule } from '@sentry/nestjs/setup';
import { VisitorThrottlerGuard } from './common/guards/visitor-throttler.guard.js';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware.js';
import { SecurityHeadersMiddleware } from './common/middleware/security-headers.middleware.js';
import { HeavyJobModule } from './common/queue/heavy-job.module.js';
import { AudioModule } from './modules/audio/audio.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { AstronomyModule } from './modules/astronomy/astronomy.module.js';
import { CongressModule } from './modules/congress/congress.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { ImagesModule } from './modules/images/images.module.js';
import { LinksModule } from './modules/links/links.module.js';
import { MediaDownloadModule } from './modules/media-download/media-download.module.js';
import { PdfModule } from './modules/pdf/pdf.module.js';
import { SyncModule } from './modules/sync/sync.module.js';
import { UtilitiesModule } from './modules/utilities/utilities.module.js';
import { VideoModule } from './modules/video/video.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

const srcDir = path.dirname(fileURLToPath(import.meta.url));

@Module({
  imports: [
    // Sem SENTRY_DSN (dev local, padrão), Sentry.init() nunca roda
    // (instrument.ts) — este módulo vira essencialmente um no-op seguro.
    SentryModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      // Mesmo .env compartilhado que o frontend usa (vite.config.ts / prisma7.config.ts).
      envFilePath: path.resolve(srcDir, '../../.env'),
    }),
    // forRootAsync (não forRoot): lê process.env dentro da factory, avaliada
    // a cada Test.createTestingModule().compile() — necessário para os testes
    // e2e conseguirem sobrescrever RATE_LIMIT_MAX por teste (ADR-016).
    ThrottlerModule.forRootAsync({
      imports: [],
      useFactory: () => ({
        throttlers: [
          {
            ttl: Number(process.env.RATE_LIMIT_TTL_SECONDS ?? 60) * 1000,
            limit: Number(process.env.RATE_LIMIT_MAX ?? 60),
          },
        ],
        // Padrão da biblioteca: "ThrottlerException: Too Many Requests" (ADR-092).
        errorMessage: 'Muitas requisições em pouco tempo. Aguarde um pouco e tente de novo.',
      }),
    }),
    PrismaModule,
    HeavyJobModule,
    HealthModule,
    LinksModule,
    ImagesModule,
    PdfModule,
    VideoModule,
    MediaDownloadModule,
    AudioModule,
    UtilitiesModule,
    AstronomyModule,
    CongressModule,
    AuthModule,
    SyncModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: VisitorThrottlerGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    // Cabeçalhos de segurança primeiro (ADR-094): assim eles também estão
    // presentes nas respostas que um atacante provoca de propósito (401, 429
    // do ThrottlerGuard, 400 do ValidationPipe).
    consumer.apply(SecurityHeadersMiddleware, RequestLoggerMiddleware).forRoutes('*');
  }
}
