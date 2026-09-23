import { BadGatewayException, BadRequestException, Logger, NotFoundException } from '@nestjs/common';

const BRASIL_API_BASE = 'https://brasilapi.com.br/api';

// BrasilAPI é rápida (dados quase sempre em cache/CDN — confirmado testando
// os endpoints reais), mas ainda assim um serviço de terceiro; não deixar
// uma requisição pendurada indefinidamente se ele cair.
const TIMEOUT_MS = 10_000;

// Achado real testando: a proteção contra bot da Cloudflare na frente da
// BrasilAPI barra com 403 requisições do `fetch` nativo do Node pra
// endpoints não cacheados (ex.: CNPJ não consultado antes) — só passa
// quando existe um User-Agent identificável. `curl` passa sem problema
// (tem User-Agent próprio); o `fetch` do Node, sem header nenhum, não.
// Testado com um User-Agent genérico ("curl/...") e um identificando o
// projeto de verdade — os dois funcionam; usamos o segundo, mais honesto.
const USER_AGENT = 'Mil1Utilidades/1.0 (+https://www.mil1utilidades.com.br)';

const logger = new Logger('BrasilApiClient');

/**
 * Chamada compartilhada para a BrasilAPI (comunidade, gratuita, sem chave —
 * mesmo provedor para CEP/CNPJ/FIPE/feriados, ver ADR-029). Nunca expõe o
 * corpo de erro da BrasilAPI ao cliente — só o status vira uma exceção
 * Nest com mensagem genérica; detalhe técnico fica só no log interno.
 */
export async function fetchBrasilApi<T>(path: string, notFoundMessage: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${BRASIL_API_BASE}${path}`, {
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
  } catch (error) {
    logger.error(`Falha ao conectar à BrasilAPI (${path})`, error instanceof Error ? error.message : String(error));
    throw new BadGatewayException('Serviço externo indisponível no momento. Tente novamente em instantes.');
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 404) {
    throw new NotFoundException(notFoundMessage);
  }
  if (response.status === 400) {
    const body = await response.text().catch(() => '');
    logger.warn(`BrasilAPI rejeitou a requisição (${path}): ${body}`);
    throw new BadRequestException('Valor inválido.');
  }
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    logger.error(`BrasilAPI respondeu ${response.status} (${path}): ${body}`);
    throw new BadGatewayException('Serviço externo indisponível no momento. Tente novamente em instantes.');
  }

  return response.json() as Promise<T>;
}
