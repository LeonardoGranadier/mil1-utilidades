import { Controller, Delete, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';
import type { User } from '../../generated/prisma/client.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { SESSION_COOKIE_NAME, type AuthenticatedRequest } from './types.js';

const SESSION_COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

// `SameSite=Lax`, sem `Domain` explícito: www.mil1utilidades.com.br e
// api.mil1utilidades.com.br são subdomínios do mesmo "site" (mesmo
// eTLD+1) — Lax já libera cookie em requisição same-site cross-origin
// (inclusive fetch/POST/DELETE, não só navegação), então não precisa de
// nenhuma configuração extra de domínio pra funcionar em produção.
function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: SESSION_COOKIE_MAX_AGE_MS,
  };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // O guard intercepta e redireciona pro consentimento do Google sozinho —
  // este método nunca chega a rodar (Passport responde antes).
  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleLogin(): void {}

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  googleCallback(@Req() req: Request, @Res() res: Response): void {
    const user = req.user as User;
    const token = this.authService.issueToken(user);

    res.cookie(SESSION_COOKIE_NAME, token, sessionCookieOptions());
    // Hash especial (não uma categoria/ferramenta real, ver `parseHash` no
    // frontend) — sinaliza pro App.tsx que acabou de logar, pra rodar a
    // migração do localStorage pra conta uma única vez (ADR-040), em vez
    // de tentar adivinhar isso por uma mudança de estado genérica.
    res.redirect(`${process.env.FRONTEND_URL ?? 'http://localhost:5173'}#__mil1_just_logged_in`);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: AuthenticatedRequest) {
    const { id, name, email, avatarUrl } = req.user;
    return { id, name, email, avatarUrl };
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions());
  }

  // Exclusão de conta (LGPD) — apaga favoritos/histórico em cascata (ver
  // schema.prisma). Sem confirmação por senha (não existe senha nesta
  // conta, só Google) — o cookie de sessão já é a prova de identidade.
  @Delete('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  async deleteAccount(@Req() req: AuthenticatedRequest, @Res({ passthrough: true }) res: Response): Promise<void> {
    await this.authService.deleteAccount(req.user.id);
    res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions());
  }
}
