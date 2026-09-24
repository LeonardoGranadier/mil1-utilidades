import { ExecutionContext } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { User } from '../../generated/prisma/client.js';
import type { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { SESSION_COOKIE_NAME } from './types.js';

function contextWithCookies(cookies: Record<string, string>): ExecutionContext {
  const request = { cookies };
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

const FAKE_USER = { id: 1, email: 'ana@example.com' } as User;

describe('JwtAuthGuard', () => {
  it('allows the request and attaches the user when the cookie has a valid token', async () => {
    const jwtService = { verify: vi.fn().mockReturnValue({ sub: 1 }) };
    const authService = { findUserById: vi.fn().mockResolvedValue(FAKE_USER) };
    const guard = new JwtAuthGuard(jwtService as unknown as JwtService, authService as unknown as AuthService);
    const context = contextWithCookies({ [SESSION_COOKIE_NAME]: 'valid.jwt.token' });

    expect(await guard.canActivate(context)).toBe(true);
    const request = context.switchToHttp().getRequest();
    expect((request as { user: User }).user).toBe(FAKE_USER);
  });

  it('rejects when there is no session cookie', async () => {
    const jwtService = { verify: vi.fn() };
    const authService = { findUserById: vi.fn() };
    const guard = new JwtAuthGuard(jwtService as unknown as JwtService, authService as unknown as AuthService);

    await expect(guard.canActivate(contextWithCookies({}))).rejects.toThrow('Não autenticado.');
    expect(jwtService.verify).not.toHaveBeenCalled();
  });

  it('rejects an invalid/expired token', async () => {
    const jwtService = {
      verify: vi.fn(() => {
        throw new Error('jwt expired');
      }),
    };
    const authService = { findUserById: vi.fn() };
    const guard = new JwtAuthGuard(jwtService as unknown as JwtService, authService as unknown as AuthService);

    await expect(guard.canActivate(contextWithCookies({ [SESSION_COOKIE_NAME]: 'bad' }))).rejects.toThrow(
      'Sessão inválida ou expirada.',
    );
  });

  it('rejects when the token is valid but the user no longer exists (deleted account)', async () => {
    const jwtService = { verify: vi.fn().mockReturnValue({ sub: 999 }) };
    const authService = { findUserById: vi.fn().mockResolvedValue(null) };
    const guard = new JwtAuthGuard(jwtService as unknown as JwtService, authService as unknown as AuthService);

    await expect(
      guard.canActivate(contextWithCookies({ [SESSION_COOKIE_NAME]: 'valid.but.orphaned' })),
    ).rejects.toThrow('Usuário não encontrado.');
  });
});
