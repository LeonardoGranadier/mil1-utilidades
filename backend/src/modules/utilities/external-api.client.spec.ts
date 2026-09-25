import { BadGatewayException, BadRequestException, NotFoundException } from '@nestjs/common';
import { fetchExternalJson } from './external-api.client.js';

function fakeFetchResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(typeof body === 'string' ? body : JSON.stringify(body)),
  } as Response;
}

describe('fetchExternalJson', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the parsed JSON body on success, sending an identifiable User-Agent', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ amount: 1, base: 'USD', rates: { BRL: 5.13 } }));

    const result = await fetchExternalJson('https://api.frankfurter.dev/v1/latest?from=USD&to=BRL', 'não encontrado');

    expect(result).toEqual({ amount: 1, base: 'USD', rates: { BRL: 5.13 } });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)['User-Agent']).toBe('Mil1Utilidades/1.0 (+https://www.mil1utilidades.com.br)');
  });

  it('merges extraHeaders (e.g. Authorization) alongside the User-Agent', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ results: [] }));

    await fetchExternalJson('https://brapi.dev/api/quote/PETR4', 'não encontrado', { Authorization: 'Bearer secret-token' });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer secret-token');
    expect(headers['User-Agent']).toBe('Mil1Utilidades/1.0 (+https://www.mil1utilidades.com.br)');
  });

  it('throws NotFoundException on a 404', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ message: 'not found' }, 404));

    await expect(fetchExternalJson('https://api.frankfurter.dev/v1/latest?from=XYZ&to=BRL', 'moeda não encontrada')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws BadRequestException (generic message) on a 400 or 422', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ message: 'bad currency pair' }, 422));

    await expect(fetchExternalJson('https://api.frankfurter.dev/v1/latest?from=USD&to=USD', 'x')).rejects.toThrow(BadRequestException);
    await expect(fetchExternalJson('https://api.frankfurter.dev/v1/latest?from=USD&to=USD', 'x')).rejects.toThrow('Valor inválido.');
  });

  it('throws BadGatewayException on any other non-2xx status', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ message: 'fora do ar' }, 503));

    await expect(fetchExternalJson('https://ipwho.is/8.8.8.8', 'x')).rejects.toThrow(BadGatewayException);
  });

  it('throws BadGatewayException when the network request itself fails', async () => {
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(fetchExternalJson('https://ipwho.is/8.8.8.8', 'x')).rejects.toThrow(BadGatewayException);
  });
});
