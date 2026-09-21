import type { ArgumentsHost } from '@nestjs/common';
import { BadRequestException, HttpStatus, NotFoundException } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import { MulterError } from 'multer';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

vi.mock('@sentry/nestjs', () => ({ captureException: vi.fn() }));

function createHost(): { host: ArgumentsHost; json: (body: unknown) => void; status: (code: number) => unknown } {
  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  const response = { status };
  const request = { method: 'GET', url: '/api/v1/example' };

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
        message: 'Unexpected file field',
      }),
    );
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
