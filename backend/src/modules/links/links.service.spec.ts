import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma, type ShortLink } from '../../generated/prisma/client.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { LinksService } from './links.service.js';

function baseLink(overrides: Partial<ShortLink> = {}): ShortLink {
  return {
    id: 1,
    code: 'abc1234',
    originalUrl: 'https://example.com',
    userId: null,
    createdAt: new Date(),
    expiresAt: null,
    active: true,
    ...overrides,
  };
}

function uniqueConstraintError(): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: '7.10.0',
    meta: { target: ['code'] },
  });
}

function createPrismaMock() {
  return {
    shortLink: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
    linkClick: {
      create: vi.fn(),
    },
  };
}

describe('LinksService', () => {
  it('creates a short link', async () => {
    const prisma = createPrismaMock();
    prisma.shortLink.create.mockResolvedValue(baseLink());
    const service = new LinksService(prisma as unknown as PrismaService);

    const link = await service.create({ url: 'https://example.com' });

    expect(link.originalUrl).toBe('https://example.com');
    expect(prisma.shortLink.create).toHaveBeenCalledTimes(1);
  });

  it('retries with a new code when the generated one collides', async () => {
    const prisma = createPrismaMock();
    prisma.shortLink.create.mockRejectedValueOnce(uniqueConstraintError()).mockResolvedValueOnce(baseLink());
    const service = new LinksService(prisma as unknown as PrismaService);

    const link = await service.create({ url: 'https://example.com' });

    expect(link).toBeDefined();
    expect(prisma.shortLink.create).toHaveBeenCalledTimes(2);
  });

  it('propagates errors that are not a code collision', async () => {
    const prisma = createPrismaMock();
    const dbDown = new Error('connection refused');
    prisma.shortLink.create.mockRejectedValue(dbDown);
    const service = new LinksService(prisma as unknown as PrismaService);

    await expect(service.create({ url: 'https://example.com' })).rejects.toBe(dbDown);
  });

  it('rejects a URL pointing to an internal/private target before ever touching the database', async () => {
    const prisma = createPrismaMock();
    const service = new LinksService(prisma as unknown as PrismaService);

    await expect(service.create({ url: 'http://169.254.169.254/latest/meta-data/' })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.shortLink.create).not.toHaveBeenCalled();
  });

  it('rejects a URL with user/password (user:pass@host) before touching the database', async () => {
    const prisma = createPrismaMock();
    const service = new LinksService(prisma as unknown as PrismaService);

    for (const url of ['https://banco.com.br@golpe.com/', 'https://user:pass@exemplo.com/', 'https://:senha@exemplo.com/']) {
      await expect(service.create({ url })).rejects.toThrow('usuário e senha');
    }
    expect(prisma.shortLink.create).not.toHaveBeenCalled();
  });

  it('finds an active link by code', async () => {
    const prisma = createPrismaMock();
    prisma.shortLink.findUnique.mockResolvedValue(baseLink());
    const service = new LinksService(prisma as unknown as PrismaService);

    const link = await service.findActiveByCode('abc1234');

    expect(link.code).toBe('abc1234');
  });

  it('throws NotFoundException when the code does not exist', async () => {
    const prisma = createPrismaMock();
    prisma.shortLink.findUnique.mockResolvedValue(null);
    const service = new LinksService(prisma as unknown as PrismaService);

    await expect(service.findActiveByCode('nope')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws NotFoundException for an inactive link', async () => {
    const prisma = createPrismaMock();
    prisma.shortLink.findUnique.mockResolvedValue(baseLink({ active: false }));
    const service = new LinksService(prisma as unknown as PrismaService);

    await expect(service.findActiveByCode('abc1234')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws NotFoundException for an expired link', async () => {
    const prisma = createPrismaMock();
    prisma.shortLink.findUnique.mockResolvedValue(baseLink({ expiresAt: new Date(Date.now() - 1000) }));
    const service = new LinksService(prisma as unknown as PrismaService);

    await expect(service.findActiveByCode('abc1234')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('registers a click', async () => {
    const prisma = createPrismaMock();
    prisma.linkClick.create.mockResolvedValue({});
    const service = new LinksService(prisma as unknown as PrismaService);

    await service.registerClick(1);

    expect(prisma.linkClick.create).toHaveBeenCalledWith({ data: { shortLinkId: 1 } });
  });
});
