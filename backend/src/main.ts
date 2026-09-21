import './instrument.js';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  // Em desenvolvimento, permite explicitamente a origem do Vite (padrão: 5173).
  // Produção deve receber uma configuração própria quando o deploy for definido.
  app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' });
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove campos não declarados no DTO
      forbidNonWhitelisted: true, // rejeita a requisição se vier campo extra
      transform: true, // converte payload para a instância do DTO
    }),
  );
  // PORT (não API_PORT) tem prioridade quando presente: plataformas como o
  // Railway injetam essa variável dinamicamente e esperam que a aplicação
  // escute nela — API_PORT continua valendo para dev local/Docker Compose,
  // onde a porta é fixa e conhecida.
  await app.listen(process.env.PORT ?? process.env.API_PORT ?? 3000);
}
await bootstrap();
