import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { GoogleStrategy } from './google.strategy.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

const SESSION_TOKEN_EXPIRY = '30d';

@Module({
  imports: [
    PassportModule,
    // Sem valor padrão pra JWT_SECRET fora deste dev-only fallback: um
    // segredo real e forte é obrigatório em produção (ver .env.example) —
    // comprometê-lo só permite forjar uma sessão de favoritos/histórico
    // (não senha nem dado financeiro), mas ainda assim precisa ser trocado
    // antes de qualquer deploy real.
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev-only-insecure-secret-change-me',
      signOptions: { expiresIn: SESSION_TOKEN_EXPIRY },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, GoogleStrategy, JwtAuthGuard],
  exports: [AuthService, JwtAuthGuard, JwtModule],
})
export class AuthModule {}
