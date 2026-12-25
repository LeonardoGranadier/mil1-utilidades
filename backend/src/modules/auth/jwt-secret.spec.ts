import { describe, expect, it } from 'vitest';
import { resolveJwtSecret } from './jwt-secret.js';

describe('resolveJwtSecret', () => {
  it.each([
    undefined,
    '',
    '   ',
    'dev-only-insecure-secret-change-me',
    'troque-por-um-valor-aleatorio-forte-antes-de-produção',
  ])('recusa %j em produção', (JWT_SECRET) => {
    expect(() => resolveJwtSecret({ NODE_ENV: 'production', JWT_SECRET })).toThrow('JWT_SECRET');
  });

  it('usa o valor configurado em produção, sem alterá-lo', () => {
    expect(resolveJwtSecret({ NODE_ENV: 'production', JWT_SECRET: 'valor-proprio ' })).toBe('valor-proprio ');
  });

  it('fora de produção, funciona sem configurar nada', () => {
    expect(resolveJwtSecret({ NODE_ENV: 'development' })).toBe('dev-only-insecure-secret-change-me');
  });
});
