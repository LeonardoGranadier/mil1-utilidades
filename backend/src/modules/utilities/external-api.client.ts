import { BadGatewayException, BadRequestException, Logger, NotFoundException } from '@nestjs/common';

const TIMEOUT_MS = 10_000;

// Mesma lição do ADR-029 (achada testando a BrasilAPI): serviços atrás de
// Cloudflare podem bloquear com 403 um `fetch` sem User-Agent identificável
// em rotas não cacheadas. Enviar sempre, aqui também, por precaução.
const USER_AGENT = 'Mil1Utilidades/1.0 (+https://www.mil1utilidades.com.br)';

const logger = new Logger('ExternalApiClient');

/**
 * Chamada genérica a um serviço externo fora da BrasilAPI (que tem seu
 * próprio wrapper — brasil-api.client.ts): Frankfurter (câmbio) e
 * ipwho.is (localização de IP). Cobre só os erros sinalizados por status
 * HTTP (404/400/422/5xx) — ipwho.is sinaliza erro de um jeito diferente
 * (sempre `200`, com `{ success: false }` no corpo), tratado à parte em
 * cada serviço que usa esse provedor específico.
 */
export async function fetchExternalJson<T>(
  url: string,
  notFoundMessage: string,
  extraHeaders?: Record<string, string>,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT, ...extraHeaders },
    });
  } catch (error) {
    logger.error(`Falha ao conectar (${url})`, error instanceof Error ? error.message : String(error));
    throw new BadGatewayException('Serviço externo indisponível no momento. Tente novamente em instantes.');
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 404) {
    throw new NotFoundException(notFoundMessage);
  }
  if (response.status === 400 || response.status === 422) {
    const body = await response.text().catch(() => '');
    logger.warn(`Serviço externo rejeitou a requisição (${url}): ${body}`);
    throw new BadRequestException('Valor inválido.');
  }
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    logger.error(`Serviço externo respondeu ${response.status} (${url}): ${body}`);
    throw new BadGatewayException('Serviço externo indisponível no momento. Tente novamente em instantes.');
  }

  return response.json() as Promise<T>;
}
