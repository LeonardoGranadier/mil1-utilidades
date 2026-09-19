import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { HeavyJobLimiterInterceptor } from './common/interceptors/heavy-job-limiter.interceptor.js';
import { AudioModule } from './modules/audio/audio.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { ImagesModule } from './modules/images/images.module.js';
import { LinksModule } from './modules/links/links.module.js';
import { PdfModule } from './modules/pdf/pdf.module.js';
import { VideoModule } from './modules/video/video.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

const srcDir = path.dirname(fileURLToPath(import.meta.url));

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // Mesmo .env compartilhado que o frontend usa (vite.config.ts / prisma7.config.ts).
      envFilePath: path.resolve(srcDir, '../../.env'),
    }),
    PrismaModule,
    HealthModule,
    LinksModule,
    ImagesModule,
    PdfModule,
    VideoModule,
    AudioModule,
  ],
  providers: [{ provide: APP_INTERCEPTOR, useClass: HeavyJobLimiterInterceptor }],
})
export class AppModule {}
