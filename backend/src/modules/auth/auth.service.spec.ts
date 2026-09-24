import type { JwtService } from '@nestjs/jwt';
import type { User } from '../../generated/prisma/client.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

function baseUser(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    googleId: 'google-123',
    email: 'ana@example.com',
    name: 'Ana',
    avatarUrl: null,
    createdAt: new Date(),
    ...overrides,
  };
}

function createPrismaMock() {
  return {
    user: {
      upsert: vi.fn(),
      findUnique: vi.fn(),
      delete: vi.fn(),
    },
  };
}

function createJwtMock() {
  return { sign: vi.fn().mockReturnValue('signed.jwt.token') };
}

describe('AuthService', () => {
  it('upserts a user by googleId on login', async () => {
    const prisma = createPrismaMock();
    prisma.user.upsert.mockResolvedValue(baseUser());
    const service = new AuthService(prisma as unknown as PrismaService, createJwtMock() as unknown as JwtService);

    const user = await service.findOrCreateUser({ googleId: 'google-123', email: 'ana@example.com', name: 'Ana', avatarUrl: null });

    expect(user.googleId).toBe('google-123');
    expect(prisma.user.upsert).toHaveBeenCalledWith({
      where: { googleId: 'google-123' },
      update: { email: 'ana@example.com', name: 'Ana', avatarUrl: null },
      create: { googleId: 'google-123', email: 'ana@example.com', name: 'Ana', avatarUrl: null },
    });
  });

  it('signs a JWT with the user id as subject', () => {
    const jwtService = createJwtMock();
    const service = new AuthService(createPrismaMock() as unknown as PrismaService, jwtService as unknown as JwtService);

    const token = service.issueToken(baseUser({ id: 42 }));

    expect(token).toBe('signed.jwt.token');
    expect(jwtService.sign).toHaveBeenCalledWith({ sub: 42 });
  });

  it('finds a user by id', async () => {
    const prisma = createPrismaMock();
    prisma.user.findUnique.mockResolvedValue(baseUser());
    const service = new AuthService(prisma as unknown as PrismaService, createJwtMock() as unknown as JwtService);

    const user = await service.findUserById(1);

    expect(user?.email).toBe('ana@example.com');
  });

  it('returns null when the user id does not exist', async () => {
    const prisma = createPrismaMock();
    prisma.user.findUnique.mockResolvedValue(null);
    const service = new AuthService(prisma as unknown as PrismaService, createJwtMock() as unknown as JwtService);

    expect(await service.findUserById(999)).toBeNull();
  });

  it('deletes the account by id', async () => {
    const prisma = createPrismaMock();
    prisma.user.delete.mockResolvedValue(baseUser());
    const service = new AuthService(prisma as unknown as PrismaService, createJwtMock() as unknown as JwtService);

    await service.deleteAccount(1);

    expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});
