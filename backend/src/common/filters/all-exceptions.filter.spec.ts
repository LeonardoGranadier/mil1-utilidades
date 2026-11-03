import type { ArgumentsHost } from '@nestjs/common';
import { BadRequestException, HttpStatus, NotFoundException, PayloadTooLargeException } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import { MulterError } from 'multer';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

vi.mock('@sentry/nestjs', () => ({ captureException: vi.fn() }));

function createHost(url = '/api/v1/example'): { host: ArgumentsHost; json: (body: unknown) => void; status: (code: number) => unknown } {
  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  const response = { status };
  const request = { method: 'GET', url };

  const host = {
    switchToHttp: () => ({
      getResponse: () => response,
      getRequest: () => request,
    }),
  } as unknown as ArgumentsHost;

  return { host, json, status };
}

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();
  const captureExceptionMock = vi.mocked(Sentry.captureException);

  afterEach(() => {
    captureExceptionMock.mockReset();
  });

  it('formats an HttpException without leaking internals', () => {
    const { host, json, status } = createHost();

    filter.catch(new BadRequestException('campo inválido'), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'campo inválido',
        path: '/api/v1/example',
      }),
    );
  });

  it('maps a MulterError (e.g. wrong upload field) to 400, not 500', () => {
    const { host, json, status } = createHost();

    filter.catch(new MulterError('LIMIT_UNEXPECTED_FILE', 'file'), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'O arquivo foi enviado num campo inesperado.',
      }),
    );
  });

  describe('mensagens do framework em PT (ADR-092)', () => {
    function messageFor(exception: unknown, url: string): { status: number; message: string } {
      const { host, json, status } = createHost(url);
      filter.catch(exception, host);
      const body = vi.mocked(json).mock.calls[0][0] as { message: string };
      return { status: vi.mocked(status).mock.calls[0][0] as number, message: body.message };
    }

    it.each([
      ['/api/v1/pdf/rotate', '20 MB'],
      ['/api/v1/pdf/merge', '20 MB'],
      ['/api/v1/pdf/from-image', '10 MB'],
      ['/api/v1/pdf/from-word', '20 MB'],
      ['/api/v1/images/ocr', '10 MB'],
      ['/api/v1/audio/convert', '50 MB'],
      ['/api/v1/audio/transcribe', '25 MB'],
      ['/api/v1/audio/subtitle?x=1', '25 MB'],
      ['/api/v1/media/trim', '200 MB'],
    ])('"File too large" em %s diz o limite real (%s)', (url, limit) => {
      const result = messageFor(new PayloadTooLargeException('File too large'), url);
      expect(result).toEqual({ status: 413, message: `O arquivo passa do limite de ${limit} desta ferramenta.` });
    });

    it('"Too many files" diz quantos arquivos cabem nas rotas de juntar', () => {
      expect(messageFor(new BadRequestException('Too many files'), '/api/v1/pdf/merge').message).toBe('Envie no máximo 10 arquivos.');
      expect(messageFor(new BadRequestException('Too many files - files'), '/api/v1/media/merge').message).toBe('Envie no máximo 10 arquivos.');
      expect(messageFor(new BadRequestException('Too many files'), '/api/v1/pdf/rotate').message).toBe('Envie só um arquivo.');
    });

    it('traduz arquivo ausente e envio interrompido', () => {
      expect(messageFor(new BadRequestException('File is required'), '/api/v1/pdf/rotate').message).toBe('Envie um arquivo.');
      expect(messageFor(new BadRequestException('Multipart: Unexpected end of form'), '/api/v1/pdf/rotate').message).toContain('interrompido');
    });

    it('corpo grande demais do body-parser vira 413 (não 500) e não vai ao Sentry', () => {
      const tooLarge = Object.assign(new Error('request entity too large'), { status: 413, expose: true, type: 'entity.too.large' });
      expect(messageFor(tooLarge, '/api/v1/links')).toEqual({ status: 413, message: 'O conteúdo enviado é grande demais.' });
      expect(captureExceptionMock).not.toHaveBeenCalled();
    });

    it('erro com status 5xx ou sem expose continua 500 genérico', () => {
      const internal = Object.assign(new Error('segredo'), { status: 503, expose: false });
      expect(messageFor(internal, '/api/v1/links')).toEqual({ status: 500, message: 'Erro interno do servidor' });
    });

    it('mensagem que não é do framework passa sem mudança', () => {
      expect(messageFor(new BadRequestException('Ticker inválido.'), '/api/v1/utilities/cotacao/x').message).toBe('Ticker inválido.');
    });
  });

  it('maps an unknown error to a generic 500 message', () => {
    const { host, json, status } = createHost();

    filter.catch(new Error('detalhe interno sensível'), host);

    expect(status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Erro interno do servidor',
      }),
    );
  });

  describe('Sentry (ADR-023)', () => {
    it('reports a genuine 500 to Sentry', () => {
      const { host } = createHost();
      const error = new Error('detalhe interno sensível');

      filter.catch(error, host);

      expect(captureExceptionMock).toHaveBeenCalledWith(error);
    });

    it('does NOT report an expected 400 (validation) to Sentry', () => {
      const { host } = createHost();

      filter.catch(new BadRequestException('campo inválido'), host);

      expect(captureExceptionMock).not.toHaveBeenCalled();
    });

    it('does NOT report an expected 404 (not found) to Sentry', () => {
      const { host } = createHost();

      filter.catch(new NotFoundException('recurso não encontrado'), host);

      expect(captureExceptionMock).not.toHaveBeenCalled();
    });
  });
});
