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
});
