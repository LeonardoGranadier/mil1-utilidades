import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  // Em desenvolvimento, permite explicitamente a origem do Vite (padrão: 5173).
  // Produção deve receber uma configuração própria quando o deploy for definido.
  app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173' });
  await app.listen(process.env.API_PORT ?? 3000);
}
await bootstrap();
