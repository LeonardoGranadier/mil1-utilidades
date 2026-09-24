import type { Request } from 'express';
import type { User } from '../../generated/prisma/client.js';

export const SESSION_COOKIE_NAME = 'mil1_session';

/** Formato salvo dentro do JWT do cookie de sessão (ADR-040). */
export interface JwtPayload {
  sub: number; // User.id
}

/** `Request` depois de passar pelo `JwtAuthGuard` — `user` sempre presente
 * (o guard já barrou a requisição com 401 se não estivesse). Preferido a
 * `declare module 'express'` (module augmentation global) — mais explícito
 * sobre onde exatamente `user` está garantido. */
export interface AuthenticatedRequest extends Request {
  user: User;
}

/** Perfil já normalizado vindo do Google (`GoogleStrategy.validate`) — só
 * os campos que este projeto realmente usa, não o objeto inteiro da lib. */
export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}
