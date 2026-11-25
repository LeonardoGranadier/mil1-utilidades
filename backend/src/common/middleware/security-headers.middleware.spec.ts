import type { NextFunction, Request, Response } from 'express';
import { SecurityHeadersMiddleware } from './security-headers.middleware.js';

describe('SecurityHeadersMiddleware', () => {
  function setup() {
    const headers: Record<string, string> = {};
    const removed: string[] = [];
    const response = {
      setHeader: (name: string, value: string) => {
        headers[name] = value;
      },
      removeHeader: (name: string) => {
        removed.push(name);
      },
    } as unknown as Response;
    const next = vi.fn() as NextFunction;

    new SecurityHeadersMiddleware().use({} as Request, response, next);

    return { headers, removed, next };
  }

  it('chama next() e define todos os cabeçalhos de segurança (ADR-094)', () => {
    const { headers, next } = setup();

    expect(next).toHaveBeenCalledTimes(1);
    expect(headers['Strict-Transport-Security']).toBe('max-age=300');
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['Referrer-Policy']).toBe('no-referrer');
    expect(headers['Permissions-Policy']).toBe('camera=(), microphone=(), geolocation=()');
    expect(headers['Content-Security-Policy']).toContain("default-src 'none'");
  });

  it('remove o X-Powered-By que o Express adiciona por padrão (ADR-095)', () => {
    const { removed } = setup();

    expect(removed).toContain('X-Powered-By');
  });

  it('não promete HSTS longo antes do TLS estar confirmado', () => {
    const { headers } = setup();

    // max-age de um ano só depois de confirmar www. e api. estáveis: não há
    // como desfazer o HSTS do lado de quem já visitou o site.
    expect(headers['Strict-Transport-Security']).not.toContain('31536000');
    expect(headers['Strict-Transport-Security']).not.toContain('includeSubDomains');
  });
});
