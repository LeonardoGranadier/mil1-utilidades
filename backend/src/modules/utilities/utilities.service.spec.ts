import { BadRequestException } from '@nestjs/common';
import { UtilitiesService } from './utilities.service.js';

function fakeFetchResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response;
}

describe('UtilitiesService', () => {
  let service: UtilitiesService;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    service = new UtilitiesService();
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('getCep', () => {
    it('strips formatting and calls BrasilAPI with only digits', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ cep: '01310100', city: 'São Paulo' }));

      const result = await service.getCep('01310-100');

      expect(result).toEqual({ cep: '01310100', city: 'São Paulo' });
      expect(fetchMock).toHaveBeenCalledWith('https://brasilapi.com.br/api/cep/v1/01310100', expect.anything());
    });

    it('rejects a CEP that does not have 8 digits without calling the network', async () => {
      await expect(service.getCep('123')).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('getCnpj', () => {
    it('strips formatting and calls BrasilAPI with only digits', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ cnpj: '00000000000191', razao_social: 'BANCO DO BRASIL SA' }));

      const result = await service.getCnpj('00.000.000/0001-91');

      expect(result).toEqual({ cnpj: '00000000000191', razao_social: 'BANCO DO BRASIL SA' });
      expect(fetchMock).toHaveBeenCalledWith('https://brasilapi.com.br/api/cnpj/v1/00000000000191', expect.anything());
    });

    it('accepts the CNPJ with letters', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ cnpj: '12ABC34501DE35' }));
      await service.getCnpj('12.abc.345/01de-35');
      expect(fetchMock).toHaveBeenCalledWith('https://brasilapi.com.br/api/cnpj/v1/12ABC34501DE35', expect.anything());
      await expect(service.getCnpj('12ABC34501DEAB')).rejects.toThrow(BadRequestException);
    });

    it('rejects a CNPJ that does not have 14 digits without calling the network', async () => {
      await expect(service.getCnpj('123')).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('getFeriados', () => {
    it('calls BrasilAPI with the given year', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse([{ date: '2026-01-01', name: 'Confraternização mundial', type: 'national' }]));

      const result = await service.getFeriados('2026');

      expect(result).toEqual([{ date: '2026-01-01', name: 'Confraternização mundial', type: 'national' }]);
      expect(fetchMock).toHaveBeenCalledWith('https://brasilapi.com.br/api/feriados/v1/2026', expect.anything());
    });

    it('rejects a year that is not 4 digits without calling the network', async () => {
      await expect(service.getFeriados('26')).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('FIPE', () => {
    it('getFipeMarcas rejects an unknown vehicle type without calling the network', async () => {
      await expect(service.getFipeMarcas('avioes')).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('getFipeMarcas calls BrasilAPI for a valid vehicle type', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse([{ nome: 'Audi', valor: '6' }]));

      const result = await service.getFipeMarcas('carros');

      expect(result).toEqual([{ nome: 'Audi', valor: '6' }]);
      expect(fetchMock).toHaveBeenCalledWith('https://brasilapi.com.br/api/fipe/marcas/v1/carros', expect.anything());
    });

    it('getFipeModelos rejects an unsafe marcaId without calling the network', async () => {
      await expect(service.getFipeModelos('carros', '6/../etc')).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('getFipeModelos calls BrasilAPI with tipo and marcaId', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse([{ modelo: 'A1', valor: '5496' }]));

      const result = await service.getFipeModelos('carros', '6');

      expect(result).toEqual([{ modelo: 'A1', valor: '5496' }]);
      expect(fetchMock).toHaveBeenCalledWith('https://brasilapi.com.br/api/fipe/veiculos/v1/carros/6', expect.anything());
    });

    it('getFipeAnos calls BrasilAPI with tipo, marcaId and modeloId', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse([{ nome: '2013 Gasolina', valor: '2013-1' }]));

      const result = await service.getFipeAnos('carros', '6', '6293');

      expect(result).toEqual([{ nome: '2013 Gasolina', valor: '2013-1' }]);
      expect(fetchMock).toHaveBeenCalledWith('https://brasilapi.com.br/api/fipe/anos/v1/carros/6/6293', expect.anything());
    });

    it('getFipeDetalhes calls BrasilAPI with tipo, marcaId, modeloId and anoId (which itself contains a dash)', async () => {
      fetchMock.mockResolvedValue(
        fakeFetchResponse({ valor: 'R$ 118.233,00', marca: 'Audi', modelo: 'A1', anoModelo: 2013, combustivel: 'Gasolina' }),
      );

      const result = await service.getFipeDetalhes('carros', '6', '6293', '2013-1');

      expect(result).toEqual({ valor: 'R$ 118.233,00', marca: 'Audi', modelo: 'A1', anoModelo: 2013, combustivel: 'Gasolina' });
      expect(fetchMock).toHaveBeenCalledWith('https://brasilapi.com.br/api/fipe/detalhes/v1/carros/6/6293/2013-1', expect.anything());
    });
  });

  describe('getCurrencyConversion', () => {
    it('calls Frankfurter with uppercased codes and the given amount', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ amount: 100, base: 'USD', date: '2026-09-23', rates: { BRL: 513.22 } }));

      const result = await service.getCurrencyConversion('usd', 'brl', '100');

      expect(result).toEqual({ amount: 100, base: 'USD', date: '2026-09-23', rates: { BRL: 513.22 } });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.frankfurter.dev/v1/latest?amount=100&from=USD&to=BRL',
        expect.anything(),
      );
    });

    it('defaults amount to 1 when not given', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ amount: 1, base: 'USD', date: '2026-09-23', rates: { BRL: 5.1322 } }));

      await service.getCurrencyConversion('USD', 'BRL', '');

      expect(fetchMock).toHaveBeenCalledWith('https://api.frankfurter.dev/v1/latest?amount=1&from=USD&to=BRL', expect.anything());
    });

    it('rejects a currency code that is not 3 letters without calling the network', async () => {
      await expect(service.getCurrencyConversion('DOLLAR', 'BRL', '1')).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects the same currency on both sides without calling the network', async () => {
      await expect(service.getCurrencyConversion('USD', 'usd', '1')).rejects.toThrow('Escolha duas moedas diferentes.');
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects a non-positive amount without calling the network', async () => {
      await expect(service.getCurrencyConversion('USD', 'BRL', '-5')).rejects.toThrow(BadRequestException);
      await expect(service.getCurrencyConversion('USD', 'BRL', '0')).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('getIpLocation', () => {
    it('calls ipwho.is and maps the response to our own shape', async () => {
      fetchMock.mockResolvedValue(
        fakeFetchResponse({
          success: true,
          ip: '8.8.8.8',
          type: 'IPv4',
          country: 'United States',
          country_code: 'US',
          region: 'California',
          city: 'San Jose',
          latitude: 37.33,
          longitude: -121.89,
          timezone: { id: 'America/Los_Angeles' },
          connection: { isp: 'Google LLC' },
        }),
      );

      const result = await service.getIpLocation('8.8.8.8');

      expect(result).toEqual({
        ip: '8.8.8.8',
        type: 'IPv4',
        country: 'United States',
        countryCode: 'US',
        region: 'California',
        city: 'San Jose',
        latitude: 37.33,
        longitude: -121.89,
        timezoneId: 'America/Los_Angeles',
        isp: 'Google LLC',
      });
      expect(fetchMock).toHaveBeenCalledWith('https://ipwho.is/8.8.8.8', expect.anything());
    });

    it('accepts a real IPv6 address (contains colons, still a single path segment)', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ success: true, ip: '2001:4860:4860::8888', country: 'United States' }));

      await service.getIpLocation('2001:4860:4860::8888');

      expect(fetchMock).toHaveBeenCalledWith('https://ipwho.is/2001:4860:4860::8888', expect.anything());
    });

    it('rejects a malformed IP without calling the network', async () => {
      await expect(service.getIpLocation('not-an-ip')).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('translates ipwho.is\' body-level error (always HTTP 200) into a BadRequestException', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ success: false, message: 'Reserved range' }));

      await expect(service.getIpLocation('192.168.1.1')).rejects.toThrow(BadRequestException);
      await expect(service.getIpLocation('192.168.1.1')).rejects.toThrow('Reserved range');
    });
  });

  describe('getStockQuote', () => {
    const originalApiKey = process.env.BRAPI_API_KEY;

    beforeEach(() => {
      process.env.BRAPI_API_KEY = 'test-brapi-key';
    });

    afterEach(() => {
      process.env.BRAPI_API_KEY = originalApiKey;
    });

    it('uppercases the ticker, sends the key via Authorization header (not the URL), and maps the response', async () => {
      fetchMock.mockResolvedValue(
        fakeFetchResponse({
          results: [
            {
              symbol: 'PETR4',
              shortName: 'PETR4',
              longName: 'Petroleo Brasileiro SA Pfd',
              currency: 'BRL',
              regularMarketPrice: 48.28,
              regularMarketDayHigh: 48.87,
              regularMarketDayLow: 47.92,
              regularMarketChangePercent: -1.99,
              regularMarketPreviousClose: 48.28,
              regularMarketTime: '2026-09-25T15:14:30.000Z',
              priceEarnings: 4.6655,
              earningsPerShare: 10.3482633,
              logourl: 'https://icons.brapi.dev/icons/PETR4.svg',
            },
          ],
        }),
      );

      const result = await service.getStockQuote('petr4');

      expect(result).toEqual({
        symbol: 'PETR4',
        name: 'Petroleo Brasileiro SA Pfd',
        currency: 'BRL',
        price: 48.28,
        changePercent: -1.99,
        dayLow: 47.92,
        dayHigh: 48.87,
        previousClose: 48.28,
        marketTime: '2026-09-25T15:14:30.000Z',
        priceEarnings: 4.6655,
        earningsPerShare: 10.3482633,
        logoUrl: 'https://icons.brapi.dev/icons/PETR4.svg',
      });

      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe('https://brapi.dev/api/quote/PETR4');
      expect(url).not.toContain('test-brapi-key');
      expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-brapi-key');
    });

    it('defaults name/priceEarnings/earningsPerShare/logoUrl when absent (typical for a FII)', async () => {
      fetchMock.mockResolvedValue(
        fakeFetchResponse({
          results: [
            {
              symbol: 'HGLG11',
              currency: 'BRL',
              regularMarketPrice: 147.88,
              regularMarketDayHigh: 148.15,
              regularMarketDayLow: 147.47,
              regularMarketChangePercent: -0.03,
              regularMarketPreviousClose: 147.88,
              regularMarketTime: '2026-09-25T15:20:30.000Z',
            },
          ],
        }),
      );

      const result = await service.getStockQuote('HGLG11');

      expect(result.name).toBe('HGLG11');
      expect(result.priceEarnings).toBeNull();
      expect(result.earningsPerShare).toBeNull();
      expect(result.logoUrl).toBeNull();
    });

    it('rejects a ticker with an invalid format without calling the network', async () => {
      await expect(service.getStockQuote('ab')).rejects.toThrow(BadRequestException);
      await expect(service.getStockQuote('')).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when brapi.dev returns an empty results array', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ results: [] }));

      await expect(service.getStockQuote('XPTO99')).rejects.toThrow('Ticker não encontrado.');
    });

    it('fails as a server configuration error (not exposed to the client) when BRAPI_API_KEY is missing', async () => {
      delete process.env.BRAPI_API_KEY;

      await expect(service.getStockQuote('PETR4')).rejects.toThrow('BRAPI_API_KEY ausente');
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('getStockComparison', () => {
    const originalApiKey = process.env.BRAPI_API_KEY;

    beforeEach(() => {
      process.env.BRAPI_API_KEY = 'test-brapi-key';
    });

    afterEach(() => {
      process.env.BRAPI_API_KEY = originalApiKey;
    });

    function quoteFor(symbol: string) {
      return {
        results: [
          { symbol, currency: 'BRL', regularMarketPrice: 10, regularMarketDayHigh: 1, regularMarketDayLow: 1, regularMarketChangePercent: 1, regularMarketPreviousClose: 1, regularMarketTime: 't' },
        ],
      };
    }

    function routeBySymbol(notFound: string[] = []) {
      fetchMock.mockImplementation((url: string) => {
        const symbol = url.split('/').pop()!;
        return Promise.resolve(notFound.includes(symbol) ? fakeFetchResponse({ error: true }, 404) : fakeFetchResponse(quoteFor(symbol)));
      });
    }

    // Plano gratuito da brapi: 1 ativo por requisição — lista com vírgula
    // dava 400 QUOTES_PER_REQUEST_EXCEEDED pra qualquer par fora dos
    // tickers de demonstração (ADR-091).
    it('calls brapi.dev once per ticker (never a comma-separated list) and keeps the order', async () => {
      routeBySymbol();

      const result = await service.getStockComparison(['petr4', 'hglg11', 'VALE3']);

      expect(result.map((r) => r.symbol)).toEqual(['PETR4', 'HGLG11', 'VALE3']);
      const urls = fetchMock.mock.calls.map(([url]) => url as string);
      expect(urls).toEqual(['https://brapi.dev/api/quote/PETR4', 'https://brapi.dev/api/quote/HGLG11', 'https://brapi.dev/api/quote/VALE3']);
      expect(urls.some((url) => url.includes(','))).toBe(false);
    });

    // O plano gratuito também recusa requisições simultâneas (429).
    it('never has two brapi.dev requests in flight at the same time', async () => {
      let inFlight = 0;
      let maxInFlight = 0;
      fetchMock.mockImplementation(async (url: string) => {
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await new Promise((resolve) => setTimeout(resolve, 5));
        inFlight--;
        return fakeFetchResponse(quoteFor(url.split('/').pop()!));
      });

      await service.getStockComparison(['PETR4', 'VALE3', 'HGLG11', 'ITUB4', 'BBDC4']);

      expect(fetchMock).toHaveBeenCalledTimes(5);
      expect(maxInFlight).toBe(1);
    });

    it('drops repeated tickers (case/spaces ignored) and blank entries', async () => {
      routeBySymbol();

      const result = await service.getStockComparison(['PETR4', ' petr4 ', '', 'VALE3']);

      expect(result.map((r) => r.symbol)).toEqual(['PETR4', 'VALE3']);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('rejects when fewer than 2 different tickers remain', async () => {
      await expect(service.getStockComparison(['PETR4', 'petr4'])).rejects.toThrow('tickers diferentes');
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects fewer than 2 or more than the maximum tickers without calling the network', async () => {
      await expect(service.getStockComparison(['PETR4'])).rejects.toThrow(BadRequestException);
      await expect(service.getStockComparison(['AAAA1', 'BBBB1', 'CCCC1', 'DDDD1', 'EEEE1', 'FFFF1'])).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects when any ticker has an invalid format, without calling the network', async () => {
      await expect(service.getStockComparison(['PETR4', 'xy'])).rejects.toThrow('Ticker inválido: "XY"');
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('names the ticker that does not exist', async () => {
      routeBySymbol(['XXXX9']);

      await expect(service.getStockComparison(['PETR4', 'XXXX9'])).rejects.toThrow('Ticker não encontrado: XXXX9.');
    });

    it('names every ticker that does not exist', async () => {
      routeBySymbol(['XXXX9', 'YYYY8']);

      await expect(service.getStockComparison(['XXXX9', 'PETR4', 'YYYY8'])).rejects.toThrow('Tickers não encontrados: XXXX9, YYYY8.');
    });

    it('propagates an upstream outage as-is (not as "not found")', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ error: true }, 503));

      await expect(service.getStockComparison(['PETR4', 'VALE3'])).rejects.toThrow('Serviço externo indisponível');
    });
  });

  describe('getStockRanking', () => {
    const originalApiKey = process.env.BRAPI_API_KEY;

    beforeEach(() => {
      process.env.BRAPI_API_KEY = 'test-brapi-key';
    });

    afterEach(() => {
      process.env.BRAPI_API_KEY = originalApiKey;
    });

    it('rejects an unknown ranking type without calling the network', async () => {
      await expect(service.getStockRanking('estranho', 10)).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('rejects a limit outside 1-20 without calling the network', async () => {
      await expect(service.getStockRanking('altas', 0)).rejects.toThrow(BadRequestException);
      await expect(service.getStockRanking('altas', 21)).rejects.toThrow(BadRequestException);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('filters out low-volume noise for "altas", keeping only entries at/above the minimum volume', async () => {
      fetchMock.mockResolvedValue(
        fakeFetchResponse({
          stocks: [
            { stock: 'TXRX3F', name: 'Textil Renauxview', close: 7.01, change: 33.78, volume: 14, type: 'stock' },
            {
              stock: 'SEQL3',
              name: 'Sequoia Logistica',
              close: 0.08,
              change: 14.29,
              volume: 1_412_200,
              type: 'stock',
              logo: 'https://icons.brapi.dev/icons/SEQL3.svg',
            },
          ],
        }),
      );

      const result = await service.getStockRanking('altas', 10);

      expect(result).toEqual([
        {
          symbol: 'SEQL3',
          name: 'Sequoia Logistica',
          price: 0.08,
          changePercent: 14.29,
          volume: 1_412_200,
          logoUrl: 'https://icons.brapi.dev/icons/SEQL3.svg',
        },
      ]);
      const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe('https://brapi.dev/api/quote/list?type=stock&sortBy=change&sortOrder=desc&limit=200');
    });

    it('defaults logoUrl to null when brapi.dev omits it', async () => {
      fetchMock.mockResolvedValue(
        fakeFetchResponse({
          stocks: [{ stock: 'BBAS3', name: 'Banco do Brasil', close: 21.65, change: 0.51, volume: 23_498_900, type: 'stock' }],
        }),
      );

      const result = await service.getStockRanking('volume', 1);

      expect(result[0].logoUrl).toBeNull();
    });

    it('sorts "baixas" ascending and "volume" descending, without the volume filter for "volume"', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ stocks: [] }));

      await service.getStockRanking('baixas', 5);
      expect((fetchMock.mock.calls[0] as [string])[0]).toContain('sortBy=change&sortOrder=asc');

      await service.getStockRanking('volume', 5);
      expect((fetchMock.mock.calls[1] as [string])[0]).toContain('sortBy=volume&sortOrder=desc');
    });

    it('drops fractional-market tickers (same stock, another code) in every ranking type', async () => {
      fetchMock.mockResolvedValue(
        fakeFetchResponse({
          stocks: [
            { stock: 'RAIZ4', name: 'Raizen', close: 1, change: 7.14, volume: 34_342_700, type: 'stock' },
            { stock: 'RAIZ4F', name: 'Raizen', close: 1, change: 7.1, volume: 600_000, type: 'stock' },
            { stock: 'MRSA3BF', name: 'MRS', close: 1, change: 20, volume: 900_000, type: 'stock' },
            { stock: 'MRSA3B', name: 'MRS', close: 1, change: 16, volume: 300_000, type: 'stock' },
          ],
        }),
      );

      expect((await service.getStockRanking('altas', 10)).map((e) => e.symbol)).toEqual(['RAIZ4', 'MRSA3B']);
      expect((await service.getStockRanking('volume', 10)).map((e) => e.symbol)).toEqual(['RAIZ4', 'MRSA3B']);
    });

    it("treats brapi's own placeholder logo (BRAPI.svg) as no logo", async () => {
      fetchMock.mockResolvedValue(
        fakeFetchResponse({
          stocks: [{ stock: 'FASA3', name: 'FASA', close: 0.29, change: 38.1, volume: 189_000, type: 'stock', logo: 'https://icons.brapi.dev/icons/BRAPI.svg' }],
        }),
      );

      expect((await service.getStockRanking('altas', 1))[0].logoUrl).toBeNull();
    });

    it('truncates to the requested limit after filtering', async () => {
      fetchMock.mockResolvedValue(
        fakeFetchResponse({
          stocks: Array.from({ length: 5 }, (_, i) => ({
            stock: `AAA${i}`,
            name: `Empresa ${i}`,
            close: 10,
            change: 5,
            volume: 500_000,
            type: 'stock',
          })),
        }),
      );

      const result = await service.getStockRanking('altas', 2);

      expect(result).toHaveLength(2);
    });
  });
});
