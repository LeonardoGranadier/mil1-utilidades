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
import { formatMegabytes, uploadLimitFor } from '../upload-limits.js';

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
    //
    // Erro 4xx do body-parser (ex.: corpo JSON acima de 100 kb) não é
    // HttpException: chega como http-errors, com `status` e `expose: true`.
    // Antes virava 500 e ia para o Sentry como falha do servidor (ADR-092).
    const clientError = clientHttpError(exception);
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : exception instanceof MulterError
        ? HttpStatus.BAD_REQUEST
        : clientError
          ? clientError.status
          : HttpStatus.INTERNAL_SERVER_ERROR;

    // originalUrl (não url) porque setGlobalPrefix monta um sub-router: request.url
    // fica relativo a esse mount point e perderia o prefixo /api/v1.
    const path = request.originalUrl ?? request.url;

    // Mensagem exposta ao cliente nunca inclui stack trace nem detalhes internos.
    const rawMessage = exception instanceof HttpException
      ? extractMessage(exception)
      : exception instanceof MulterError
        ? exception.message
        : clientError
          ? clientError.message
          : 'Erro interno do servidor';
    const message = translateFrameworkMessage(rawMessage, path);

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

// Mensagens fixas, em inglês, do Multer, do ParseFilePipe e do body-parser
// chegavam até o formulário ("File too large", "Too many files"). O Nest
// não as deixa configurar, então são traduzidas aqui, pelo texto (ADR-092).
// Mensagem que não está na lista passa sem mudança.
function translateFrameworkMessage(message: string, path: string): string {
  const limit = uploadLimitFor(path);

  if (message === 'File too large' || message.startsWith('Validation failed (current file size')) {
    return limit
      ? `O arquivo passa do limite de ${formatMegabytes(limit.maxBytes)} desta ferramenta.`
      : 'O arquivo é grande demais para esta ferramenta.';
  }
  if (message.startsWith('Too many files')) {
    if (limit && limit.maxFiles > 1) return `Envie no máximo ${limit.maxFiles} arquivos.`;
    return limit ? 'Envie só um arquivo.' : 'Arquivos demais no envio.';
  }
  if (message === 'File is required') {
    return 'Envie um arquivo.';
  }
  if (message.startsWith('Unexpected file field') || message.startsWith('Unexpected field')) {
    return 'O arquivo foi enviado num campo inesperado.';
  }
  if (message.startsWith('Multipart:') || message === 'Unexpected end of form') {
    return 'O envio do arquivo foi interrompido ou chegou incompleto. Tente de novo.';
  }
  if (message === 'request entity too large') {
    return 'O conteúdo enviado é grande demais.';
  }
  return message;
}

function clientHttpError(exception: unknown): { status: number; message: string } | null {
  if (typeof exception !== 'object' || exception === null) return null;
  const { status, expose, message } = exception as { status?: unknown; expose?: unknown; message?: unknown };
  if (typeof status !== 'number' || status < 400 || status >= 500 || expose !== true) return null;
  return { status, message: typeof message === 'string' ? message : 'Requisição inválida.' };
}
