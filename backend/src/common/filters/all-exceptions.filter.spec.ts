import type { ArgumentsHost } from '@nestjs/common';
import { BadRequestException, HttpStatus } from '@nestjs/common';
import { MulterError } from 'multer';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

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
});
