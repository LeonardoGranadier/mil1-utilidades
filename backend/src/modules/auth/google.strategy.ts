import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, type Profile, type VerifyCallback } from 'passport-google-oauth20';
import type { User } from '../../generated/prisma/client.js';
import { AuthService } from './auth.service.js';

// 'not-configured' em vez de undefined/'': o construtor de OAuth2Strategy
// (passport-oauth2, base desta lib) lança erro síncrono se clientID/
// clientSecret vierem vazios — isso derrubaria o Nest inteiro no boot só
// porque o login com Google ainda não foi configurado neste ambiente
// (ADR-040). Com um valor fictício, a aplicação sobe normal — só o fluxo
// de login em si não funciona até as variáveis reais existirem.
@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private readonly authService: AuthService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID || 'not-configured',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'not-configured',
      callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/api/v1/auth/google/callback',
      scope: ['email', 'profile'],
    });
  }

  async validate(_accessToken: string, _refreshToken: string, profile: Profile, done: VerifyCallback): Promise<void> {
    const email = profile.emails?.[0]?.value;
    if (!email) {
      done(new UnauthorizedException('Sua conta do Google não tem um e-mail público — não é possível entrar.'), false);
      return;
    }

    let user: User;
    try {
      user = await this.authService.findOrCreateUser({
        googleId: profile.id,
        email,
        name: profile.displayName,
        avatarUrl: profile.photos?.[0]?.value ?? null,
      });
    } catch (error) {
      done(error as Error, false);
      return;
    }

    done(null, user);
  }
}
