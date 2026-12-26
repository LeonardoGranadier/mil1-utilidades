import { isIP } from 'node:net';
import type { Request } from 'express';

/** Endereço de quem fez o pedido. Em produção o Railway fica na frente e
 * informa o visitante em `X-Real-IP`, substituindo o que vier do cliente
 * (ADR-126). Sem o cabeçalho (dev local), vale o da conexão. */
export function clientIp(request: Pick<Request, 'headers' | 'ip'>): string {
  const header = request.headers['x-real-ip'];
  return typeof header === 'string' && isIP(header.trim()) ? header.trim() : (request.ip ?? 'desconhecido');
}
