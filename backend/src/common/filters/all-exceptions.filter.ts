import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import type { Request, Response } from 'express';
import { MulterError } from 'multer';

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

    // @nestjs/platform-express já traduz a maioria dos MulterError para
    // HttpException (ex.: LIMIT_FILE_SIZE -> 413), mas faz isso comparando
    // STRINGS de mensagem hardcoded contra a versão do multer que ele espera.
    // Com multer 2.4.0 instalado aqui, "campo de upload errado" chega com a
    // mensagem "Unexpected file field", enquanto o Nest procura por
    // "Unexpected field" — não bate, e o MulterError cru escapa sem virar
    // HttpException. Esse fallback cobre esse (e qualquer futuro) descompasso
    // de versão: de qualquer forma é erro do cliente, não do servidor.
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : exception instanceof MulterError
        ? HttpStatus.BAD_REQUEST
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // Mensagem exposta ao cliente nunca inclui stack trace nem detalhes internos.
    const message = exception instanceof HttpException
      ? extractMessage(exception)
      : exception instanceof MulterError
        ? exception.message
        : 'Erro interno do servidor';

    // originalUrl (não url) porque setGlobalPrefix monta um sub-router: request.url
    // fica relativo a esse mount point e perderia o prefixo /api/v1.
    const path = request.originalUrl ?? request.url;

    // Só reporta ao Sentry (ADR-023) o que é de fato inesperado — um 400 de
    // validação ou um 404 de "não encontrado" é comportamento normal da
    // API, não um erro pra investigar. Sem SENTRY_DSN configurado, esta
    // chamada é um no-op seguro (ver instrument.ts).
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      Sentry.captureException(exception);
    }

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
