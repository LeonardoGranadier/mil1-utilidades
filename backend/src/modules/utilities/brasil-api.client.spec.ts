import { BadGatewayException, BadRequestException, NotFoundException } from '@nestjs/common';
import { fetchBrasilApi } from './brasil-api.client.js';

function fakeFetchResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(typeof body === 'string' ? body : JSON.stringify(body)),
  } as Response;
}

describe('fetchBrasilApi', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the parsed JSON body on success', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ cep: '01310100' }));

    const result = await fetchBrasilApi('/cep/v1/01310100', 'não encontrado');

    expect(result).toEqual({ cep: '01310100' });
    expect(fetchMock).toHaveBeenCalledWith('https://brasilapi.com.br/api/cep/v1/01310100', expect.anything());
  });

  it('always sends an identifiable User-Agent (Cloudflare em frente à BrasilAPI bloqueia fetch sem User-Agent com 403 em rotas não cacheadas — achado testando de verdade)', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ cep: '01310100' }));

    await fetchBrasilApi('/cep/v1/01310100', 'não encontrado');

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)['User-Agent']).toBe('Mil1Utilidades/1.0 (+https://www.mil1utilidades.com.br)');
  });

  it('throws NotFoundException (with the caller-provided message) on a 404', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ message: 'not found upstream' }, 404));

    await expect(fetchBrasilApi('/cep/v1/00000000', 'CEP não encontrado.')).rejects.toThrow(NotFoundException);
    await expect(fetchBrasilApi('/cep/v1/00000000', 'CEP não encontrado.')).rejects.toThrow('CEP não encontrado.');
  });

  it('throws BadRequestException (generic message, not the upstream body) on a 400', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ message: 'detalhe interno da BrasilAPI' }, 400));

    await expect(fetchBrasilApi('/cnpj/v1/123', 'não encontrado')).rejects.toThrow(BadRequestException);
    await expect(fetchBrasilApi('/cnpj/v1/123', 'não encontrado')).rejects.toThrow('Valor inválido.');
  });

  it('throws BadGatewayException on any other non-2xx status', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ message: 'fora do ar' }, 503));

    await expect(fetchBrasilApi('/feriados/v1/2026', 'não encontrado')).rejects.toThrow(BadGatewayException);
  });

  it('throws BadGatewayException when the network request itself fails (no response at all)', async () => {
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(fetchBrasilApi('/cep/v1/01310100', 'não encontrado')).rejects.toThrow(BadGatewayException);
  });
});
