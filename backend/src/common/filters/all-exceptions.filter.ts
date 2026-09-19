import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

interface ErrorResponseBody {
  statusCode: number;
  message: string;
  path: string;
  timestamp: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    // Mensagem exposta ao cliente nunca inclui stack trace nem detalhes internos.
    const message = exception instanceof HttpException ? extractMessage(exception) : 'Erro interno do servidor';

    // originalUrl (não url) porque setGlobalPrefix monta um sub-router: request.url
    // fica relativo a esse mount point e perderia o prefixo /api/v1.
    const path = request.originalUrl ?? request.url;

    this.logger.error(
      `${request.method} ${path} -> ${status}: ${exception instanceof Error ? exception.message : String(exception)}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    const body: ErrorResponseBody = {
      statusCode: status,
      message,
      path,
      timestamp: new Date().toISOString(),
    };

    response.status(status).json(body);
  }
}

function extractMessage(exception: HttpException): string {
  const response = exception.getResponse();

  if (typeof response === 'string') {
    return response;
  }

  if (typeof response === 'object' && response !== null && 'message' in response) {
    const { message } = response as { message: unknown };
    return Array.isArray(message) ? message.join(', ') : String(message);
  }

  return exception.message;
}
