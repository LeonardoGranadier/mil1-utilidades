import { Injectable } from '@nestjs/common';
import type { NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

/**
 * Cabeçalhos de segurança HTTP em toda resposta da API (ADR-094).
 *
 * Motivo: o `securityheaders.com` dava nota F no domínio do projeto. Não era
 * falha de código — nenhum framework envia esses cabeçalhos por padrão, e a
 * API não tinha nenhum. Eles não bloqueiam ataques no servidor; eles dizem ao
 * navegador como se comportar ao consumir a resposta.
 *
 * Middleware, não interceptor, pelo mesmo motivo do RequestLoggerMiddleware
 * (ADR-017): precisa rodar antes de guards/filtros, para valer também nas
 * respostas de erro (400/401/429/500) — que são justamente as que um atacante
 * provoca de propósito.
 *
 * Aqui os valores são os de uma API que devolve só JSON: nada de CSP frouxa
 * "para não quebrar o site", porque a API não serve HTML nem script nenhum.
 */
@Injectable()
export class SecurityHeadersMiddleware implements NestMiddleware {
  use(_request: Request, response: Response, next: NextFunction): void {
    // Remove o `X-Powered-By: Express` que o framework adiciona por padrão
    // (ADR-095). Não é uma vulnerabilidade — é fingerprinting: revela a stack
    // de graça para quem procura exploits específicos do Express. O middleware
    // de init do Express já escreveu o header quando este roda, então
    // `removeHeader` aqui resolve num lugar só, valendo também para os testes
    // e2e (que compartilham este middleware, mas não passam pelo main.ts).
    response.removeHeader('X-Powered-By');


    // O Railway já entrega HTTPS nos domínios (docs/SECURITY.md). O HSTS
    // começa com 5 minutos DE PROPÓSITO: o navegador memoriza o domínio e
    // passa a recusar HTTP, e não há como desfazer isso do lado de quem já
    // visitou. Com `max-age` de um ano, um certificado quebrado deixaria
    // clientes sem acesso. Subir para 31536000 só depois de confirmar o TLS
    // de api. e www. estável. `includeSubDomains` fica de fora até todo
    // subdomínio existente ter certificado válido — hoje não há inventário.
    response.setHeader('Strict-Transport-Security', 'max-age=300');

    // Impede o navegador de "adivinhar" o tipo do arquivo e executar como
    // script algo que veio rotulado como outra coisa (ex.: JSON com HTML).
    response.setHeader('X-Content-Type-Options', 'nosniff');

    // A API nunca deve ser carregada dentro de um iframe de outro site —
    // seria clickjacking sobre uma resposta autenticada.
    response.setHeader('X-Frame-Options', 'DENY');

    // Não vaza a URL de origem da API para sites de terceiros.
    response.setHeader('Referrer-Policy', 'no-referrer');

    // A API não usa câmera, microfone nem localização. Importante: no
    // FRONTEND o valor de câmera precisa ser `(self)` — o leitor de QR code e
    // de código de barras usa getUserMedia (ADR-084/087). Aqui é API, então
    // bloquear tudo é seguro.
    response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    // CSP mínima para uma API: nega tudo por padrão (a resposta é JSON, não
    // tem recurso para carregar) e trava base-uri/form-action/frame-ancestors,
    // que são as diretivas sem risco de quebrar consumo de API.
    response.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    );

    next();
  }
}
