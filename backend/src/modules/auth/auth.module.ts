import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { GoogleStrategy } from './google.strategy.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { resolveJwtSecret } from './jwt-secret.js';

const SESSION_TOKEN_EXPIRY = '30d';

@Module({
  imports: [
    PassportModule,
    // registerAsync (não register): a factory roda na inicialização, depois
    // que o ConfigModule carrega o .env. Em produção, sem um JWT_SECRET
    // próprio, o backend não sobe (ver jwt-secret.ts).
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: resolveJwtSecret(),
        signOptions: { expiresIn: SESSION_TOKEN_EXPIRY },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, GoogleStrategy, JwtAuthGuard],
  exports: [AuthService, JwtAuthGuard, JwtModule],
})
export class AuthModule {}
