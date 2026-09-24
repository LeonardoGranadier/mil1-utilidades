import { type CanActivate, type ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import { SESSION_COOKIE_NAME, type AuthenticatedRequest, type JwtPayload } from './types.js';

/** Protege rotas que exigem login (favoritos/histórico sincronizados,
 * excluir conta) — lê o cookie de sessão, valida o JWT, carrega o usuário
 * do banco (não confia só no payload assinado: a conta pode ter sido
 * excluída depois do token emitido) e anexa em `request.user`. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = (request.cookies as Record<string, string> | undefined)?.[SESSION_COOKIE_NAME];
    if (!token) {
      throw new UnauthorizedException('Não autenticado.');
    }

    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }

    const user = await this.authService.findUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    (request as AuthenticatedRequest).user = user;
    return true;
  }
}
