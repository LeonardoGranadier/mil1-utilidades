import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { User } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { GoogleProfile, JwtPayload } from './types.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  /** Cria o usuário no primeiro login; nos seguintes, atualiza nome/e-mail/
   * foto (podem mudar do lado do Google) sem duplicar linha — `googleId` é
   * a identidade estável, `email` pode mudar. */
  async findOrCreateUser(profile: GoogleProfile): Promise<User> {
    return this.prisma.user.upsert({
      where: { googleId: profile.googleId },
      update: { email: profile.email, name: profile.name, avatarUrl: profile.avatarUrl },
      create: profile,
    });
  }

  issueToken(user: User): string {
    const payload: JwtPayload = { sub: user.id };
    return this.jwtService.sign(payload);
  }

  async findUserById(userId: number): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id: userId } });
  }

  /** Apaga a conta e, em cascata (constraint do banco, ver schema.prisma),
   * favoritos e histórico junto — direito à exclusão de dados (LGPD). */
  async deleteAccount(userId: number): Promise<void> {
    await this.prisma.user.delete({ where: { id: userId } });
  }
}
