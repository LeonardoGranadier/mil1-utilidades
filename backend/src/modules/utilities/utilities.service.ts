import { isIP } from 'node:net';
import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { fetchBrasilApi } from './brasil-api.client.js';
import { fetchExternalJson } from './external-api.client.js';
import {
  FIPE_VEHICLE_TYPES,
  type BrapiQuoteResponse,
  type CepResult,
  type CnpjResult,
  type CurrencyConversion,
  type Feriado,
  type FipeAno,
  type FipeDetalhes,
  type FipeMarca,
  type FipeModelo,
  type FipeVehicleType,
  type IpLocation,
  type IpLocationRaw,
  type StockQuote,
} from './utilities.types.js';

// Frankfurter (câmbio, dados do Banco Central Europeu — frankfurter.dev):
// a v1 tem um header "deprecation" apontando pra v2, mas a v2 tem um
// contrato bem diferente (sem `amount`/`symbols`, devolveria TODAS as
// moedas de uma vez, exigindo filtrar e escalar no nosso lado) — testado
// antes de decidir. v1 continua respondendo normalmente meses depois da
// data de "deprecation", sem sinal de desligamento forçado; usamos ela.
const FRANKFURTER_BASE = 'https://api.frankfurter.dev/v1';

// ipwho.is: gratuito, sem chave, HTTPS, CORS liberado — ao contrário de
// ip-api.com (só HTTP no plano grátis, bloqueado por mixed content num
// site HTTPS) e outros que exigem cadastro.
const IPWHOIS_BASE = 'https://ipwho.is';

// brapi.dev (cotações da B3 — comunidade, mesmo espírito da BrasilAPI):
// diferente das outras fontes deste módulo, exige uma API key própria
// (plano gratuito real, não só os 4 tickers de demonstração sem chave —
// conferido testando antes de decidir, ver ADR-047). A key é do
// servidor, nunca do usuário — mesmo padrão do OPENAI_API_KEY.
const BRAPI_BASE = 'https://brapi.dev/api';

// Tickers da B3: 4 letras (código da empresa) + 1-2 dígitos (classe da
// ação/cota) — ex.: PETR4, VALE3, HGLG11, SANB11. Permissivo de propósito
// (só filtra lixo óbvio); a brapi.dev já responde 404 pra ticker inválido
// de verdade, não precisamos adivinhar todas as regras da B3 aqui.
const TICKER_PATTERN = /^[A-Z0-9]{4,7}$/;

function onlyDigits(input: string): string {
  return input.replace(/\D/g, '');
}

/** Os IDs de marca/modelo/ano da FIPE vêm da própria BrasilAPI (nunca
 * digitados à mão pelo usuário) — mas como viram parte da URL da próxima
 * chamada, valida-se o formato mesmo assim (defesa em profundidade, não
 * confiar que o cliente sempre manda de volta exatamente o que recebeu). */
const SAFE_ID = /^[\w-]+$/;

function assertSafeId(value: string, label: string): void {
  if (!SAFE_ID.test(value)) {
    throw new BadRequestException(`${label} inválido.`);
  }
}

function assertVehicleType(tipo: string): asserts tipo is FipeVehicleType {
  if (!FIPE_VEHICLE_TYPES.includes(tipo as FipeVehicleType)) {
    throw new BadRequestException(`Tipo de veículo deve ser um de: ${FIPE_VEHICLE_TYPES.join(', ')}.`);
  }
}

/**
 * Consultas a serviços públicos gratuitos (BrasilAPI — comunidade,
 * sem chave, ver ADR-029): CEP, CNPJ, feriados nacionais e tabela FIPE.
 * Nenhum estado próprio — cada método só valida e repassa pra BrasilAPI.
 */
@Injectable()
export class UtilitiesService {
  private readonly logger = new Logger(UtilitiesService.name);

  // Todo método é `async` de propósito, mesmo quando o corpo não tem
  // nenhum `await` — sem isso, a validação que lança ANTES do `return
  // fetchBrasilApi(...)` joga uma exceção SÍNCRONA em vez de devolver uma
  // Promise rejeitada. O Nest lida bem com os dois casos (o controller
  // funciona do mesmo jeito), mas testar com `.rejects.toThrow()` só
  // funciona de verdade com uma Promise rejeitada — achado escrevendo os
  // testes deste próprio serviço.
  async getCep(cep: string): Promise<CepResult> {
    const digits = onlyDigits(cep);
    if (digits.length !== 8) {
      throw new BadRequestException('CEP deve ter 8 dígitos.');
    }
    return fetchBrasilApi<CepResult>(`/cep/v1/${digits}`, 'CEP não encontrado.');
  }

  async getCnpj(cnpj: string): Promise<CnpjResult> {
    const digits = onlyDigits(cnpj);
    if (digits.length !== 14) {
      throw new BadRequestException('CNPJ deve ter 14 dígitos.');
    }
    return fetchBrasilApi<CnpjResult>(`/cnpj/v1/${digits}`, 'CNPJ não encontrado.');
  }

  // Só feriados NACIONAIS — a BrasilAPI (e nenhuma outra fonte gratuita
  // conhecida) não cobre feriados estaduais/municipais, que variam por
  // estado/cidade e não têm uma fonte única e confiável. Ver ADR-029.
  async getFeriados(ano: string): Promise<Feriado[]> {
    if (!/^\d{4}$/.test(ano)) {
      throw new BadRequestException('Ano deve ter 4 dígitos (ex.: 2026).');
    }
    return fetchBrasilApi<Feriado[]>(`/feriados/v1/${ano}`, 'Nenhum feriado encontrado para esse ano.');
  }

  async getFipeMarcas(tipo: string): Promise<FipeMarca[]> {
    assertVehicleType(tipo);
    return fetchBrasilApi<FipeMarca[]>(`/fipe/marcas/v1/${tipo}`, 'Nenhuma marca encontrada.');
  }

  async getFipeModelos(tipo: string, marcaId: string): Promise<FipeModelo[]> {
    assertVehicleType(tipo);
    assertSafeId(marcaId, 'Código da marca');
    return fetchBrasilApi<FipeModelo[]>(`/fipe/veiculos/v1/${tipo}/${marcaId}`, 'Nenhum modelo encontrado para essa marca.');
  }

  async getFipeAnos(tipo: string, marcaId: string, modeloId: string): Promise<FipeAno[]> {
    assertVehicleType(tipo);
    assertSafeId(marcaId, 'Código da marca');
    assertSafeId(modeloId, 'Código do modelo');
    return fetchBrasilApi<FipeAno[]>(`/fipe/anos/v1/${tipo}/${marcaId}/${modeloId}`, 'Nenhum ano encontrado para esse modelo.');
  }

  async getFipeDetalhes(tipo: string, marcaId: string, modeloId: string, anoId: string): Promise<FipeDetalhes> {
    assertVehicleType(tipo);
    assertSafeId(marcaId, 'Código da marca');
    assertSafeId(modeloId, 'Código do modelo');
    assertSafeId(anoId, 'Código do ano');
    return fetchBrasilApi<FipeDetalhes>(
      `/fipe/detalhes/v1/${tipo}/${marcaId}/${modeloId}/${anoId}`,
      'Não foi possível encontrar o preço para essa combinação de marca/modelo/ano.',
    );
  }

  async getCurrencyConversion(from: string, to: string, amount: string): Promise<CurrencyConversion> {
    const fromCode = from.trim().toUpperCase();
    const toCode = to.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(fromCode) || !/^[A-Z]{3}$/.test(toCode)) {
      throw new BadRequestException('Código de moeda deve ter 3 letras (ex.: USD, BRL).');
    }
    if (fromCode === toCode) {
      throw new BadRequestException('Escolha duas moedas diferentes.');
    }

    const amountNumber = amount ? Number(amount) : 1;
    if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
      throw new BadRequestException('Valor deve ser um número maior que zero.');
    }

    return fetchExternalJson<CurrencyConversion>(
      `${FRANKFURTER_BASE}/latest?amount=${amountNumber}&from=${fromCode}&to=${toCode}`,
      'Par de moedas não encontrado.',
    );
  }

  async getIpLocation(ip: string): Promise<IpLocation> {
    const trimmed = ip.trim();
    if (isIP(trimmed) === 0) {
      throw new BadRequestException('Endereço IP inválido.');
    }

    // ipwho.is sempre responde 200 — mesmo em erro (IP reservado/privado,
    // por exemplo) — sinalizando por `success: false` no corpo, não pelo
    // status HTTP. fetchExternalJson só cobre os erros de status; este
    // caso precisa ser conferido aqui, depois da resposta já vir.
    const raw = await fetchExternalJson<IpLocationRaw>(`${IPWHOIS_BASE}/${trimmed}`, 'IP não encontrado.');
    if (!raw.success) {
      throw new BadRequestException(raw.message ?? 'Não foi possível localizar esse IP.');
    }

    return {
      ip: raw.ip ?? trimmed,
      type: raw.type ?? '',
      country: raw.country ?? '',
      countryCode: raw.country_code ?? '',
      region: raw.region ?? '',
      city: raw.city ?? '',
      latitude: raw.latitude ?? 0,
      longitude: raw.longitude ?? 0,
      timezoneId: raw.timezone?.id ?? '',
      isp: raw.connection?.isp ?? raw.connection?.org ?? '',
    };
  }

  async getStockQuote(ticker: string): Promise<StockQuote> {
    const symbol = ticker.trim().toUpperCase();
    if (!TICKER_PATTERN.test(symbol)) {
      throw new BadRequestException('Ticker inválido — use o código da B3 (ex.: PETR4, HGLG11).');
    }

    const apiKey = process.env.BRAPI_API_KEY;
    if (!apiKey) {
      // Erro de configuração do servidor, não do usuário — mesmo padrão do
      // OPENAI_API_KEY ausente (transcription): nunca expor ao cliente que
      // a key está faltando, só no log interno.
      this.logger.error('BRAPI_API_KEY não configurada — consulta de cotação indisponível.');
      throw new Error('BRAPI_API_KEY ausente');
    }

    // Token via header (Authorization: Bearer), não query string — evita
    // vazar a key nos logs do fetchExternalJson, que loga a URL em caso de
    // erro (400/422/5xx). Confirmado que a brapi.dev aceita os dois jeitos.
    const raw = await fetchExternalJson<BrapiQuoteResponse>(`${BRAPI_BASE}/quote/${symbol}`, 'Ticker não encontrado.', {
      Authorization: `Bearer ${apiKey}`,
    });
    const quote = raw.results?.[0];
    if (!quote) {
      throw new NotFoundException('Ticker não encontrado.');
    }

    return {
      symbol: quote.symbol,
      name: quote.longName ?? quote.shortName ?? quote.symbol,
      currency: quote.currency,
      price: quote.regularMarketPrice,
      changePercent: quote.regularMarketChangePercent,
      dayLow: quote.regularMarketDayLow,
      dayHigh: quote.regularMarketDayHigh,
      previousClose: quote.regularMarketPreviousClose,
      marketTime: quote.regularMarketTime,
      priceEarnings: quote.priceEarnings ?? null,
      earningsPerShare: quote.earningsPerShare ?? null,
      logoUrl: quote.logourl ?? null,
    };
  }
}
