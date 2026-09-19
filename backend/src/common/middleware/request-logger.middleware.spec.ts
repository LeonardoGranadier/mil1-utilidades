import { EventEmitter } from 'node:events';
import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { RequestLoggerMiddleware } from './request-logger.middleware.js';

describe('RequestLoggerMiddleware', () => {
  it('calls next() right away, then logs method/rota/status/duração quando a resposta termina', () => {
    const logSpy = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    const middleware = new RequestLoggerMiddleware();
    const next = vi.fn() as NextFunction;

    const request = { method: 'POST', originalUrl: '/api/v1/links' } as Request;
    // response real precisa emitir 'finish' — EventEmitter simula isso sem subir um servidor HTTP de verdade.
    const response = Object.assign(new EventEmitter(), { statusCode: 201 }) as unknown as Response;

    middleware.use(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(logSpy).not.toHaveBeenCalled();

    (response as unknown as EventEmitter).emit('finish');

    expect(logSpy).toHaveBeenCalledTimes(1);
    const [message] = logSpy.mock.calls[0]!;
    expect(message).toMatch(/^POST \/api\/v1\/links 201 \d+ms$/);

    logSpy.mockRestore();
  });

  it('não loga nada se a resposta nunca terminar', () => {
    const logSpy = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    const middleware = new RequestLoggerMiddleware();

    const request = { method: 'GET', originalUrl: '/api/v1/health' } as Request;
    const response = Object.assign(new EventEmitter(), { statusCode: 200 }) as unknown as Response;

    middleware.use(request, response, vi.fn() as NextFunction);

    expect(logSpy).not.toHaveBeenCalled();
    logSpy.mockRestore();
  });
});
