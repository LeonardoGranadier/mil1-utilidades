import { Injectable, Logger } from '@nestjs/common';
import type { NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

/**
 * Loga método, rota, status e duração de toda requisição HTTP (ADR-017).
 * Middleware, não interceptor: interceptors globais rodam DEPOIS dos guards
 * — uma requisição barrada pelo ThrottlerGuard (429, ADR-016) ou pelo
 * HeavyJobLimiterInterceptor (429, ADR-013) nunca chegaria a um interceptor.
 * Middleware roda primeiro, antes de tudo, então captura toda requisição.
 *
 * response.on('finish') (não medir dentro do handler): só dispara depois
 * que a resposta real já foi enviada, garantindo o status code final —
 * lido antes disso (ex.: dentro de um interceptor) pode não refletir o
 * código que o filtro de exceções ainda vai definir.
 */
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(request: Request, response: Response, next: NextFunction): void {
    const start = Date.now();

    response.on('finish', () => {
      const durationMs = Date.now() - start;
      this.logger.log(`${request.method} ${request.originalUrl} ${response.statusCode} ${durationMs}ms`);
    });

    next();
  }
}
