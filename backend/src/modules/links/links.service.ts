import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Prisma, type ShortLink } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateShortLinkDto } from './dto/create-short-link.dto.js';
import { generateShortCode } from './short-code.js';
import { isBlockedRedirectTarget } from './validate-redirect-target.js';

const MAX_CODE_ATTEMPTS = 5;

@Injectable()
export class LinksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateShortLinkDto): Promise<ShortLink> {
    if (isBlockedRedirectTarget(dto.url)) {
      throw new BadRequestException('Não é possível encurtar links para endereços internos/privados.');
    }
    if (hasCredentials(dto.url)) {
      throw new BadRequestException(
        'Links com usuário e senha (usuario:senha@site) não são aceitos: a senha ficaria visível para quem abrir o link, e esse formato é usado para disfarçar o site de destino.',
      );
    }

    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
      const code = generateShortCode();

      try {
        return await this.prisma.shortLink.create({
          data: { code, originalUrl: dto.url },
        });
      } catch (error) {
        if (isCodeCollision(error)) {
          continue;
        }
        throw error;
      }
    }

    throw new InternalServerErrorException('Não foi possível gerar um código único. Tente novamente.');
  }

  async findActiveByCode(code: string): Promise<ShortLink> {
    const link = await this.prisma.shortLink.findUnique({ where: { code } });

    if (!link || !link.active || isExpired(link)) {
      throw new NotFoundException('Link não encontrado.');
    }

    return link;
  }

  async registerClick(shortLinkId: number): Promise<void> {
    await this.prisma.linkClick.create({ data: { shortLinkId } });
  }
}

function isCodeCollision(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002' &&
    Array.isArray(error.meta?.target) &&
    error.meta.target.includes('code')
  );
}

// https://banco.com.br@golpe.com abre golpe.com — o trecho antes do "@" é
// usuário, não o site (ADR-091).
function hasCredentials(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.username !== '' || parsed.password !== '';
  } catch {
    return false;
  }
}

function isExpired(link: ShortLink): boolean {
  return link.expiresAt !== null && link.expiresAt.getTime() < Date.now();
}
