import type { PrismaService } from '../../prisma/prisma.service.js';
import { SyncService } from './sync.service.js';

function createPrismaMock() {
  return {
    favorite: {
      findMany: vi.fn(),
      upsert: vi.fn(),
      deleteMany: vi.fn(),
    },
    historyEntry: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      upsert: vi.fn(),
      deleteMany: vi.fn(),
    },
  };
}

describe('SyncService', () => {
  describe('favorites', () => {
    it('lists favorites as plain toolId strings', async () => {
      const prisma = createPrismaMock();
      prisma.favorite.findMany.mockResolvedValue([{ toolId: 'pdf/comprimir' }, { toolId: 'pdf/juntar' }]);
      const service = new SyncService(prisma as unknown as PrismaService);

      expect(await service.getFavorites(1)).toEqual(['pdf/comprimir', 'pdf/juntar']);
    });

    it('adds a favorite via upsert (idempotent on repeat)', async () => {
      const prisma = createPrismaMock();
      const service = new SyncService(prisma as unknown as PrismaService);

      await service.addFavorite(1, 'pdf/comprimir');

      expect(prisma.favorite.upsert).toHaveBeenCalledWith({
        where: { userId_toolId: { userId: 1, toolId: 'pdf/comprimir' } },
        update: {},
        create: { userId: 1, toolId: 'pdf/comprimir' },
      });
    });

    it('removes a favorite', async () => {
      const prisma = createPrismaMock();
      const service = new SyncService(prisma as unknown as PrismaService);

      await service.removeFavorite(1, 'pdf/comprimir');

      expect(prisma.favorite.deleteMany).toHaveBeenCalledWith({ where: { userId: 1, toolId: 'pdf/comprimir' } });
    });
  });

  describe('history', () => {
    it('lists history as {toolId, visitedAt epoch ms}', async () => {
      const prisma = createPrismaMock();
      prisma.historyEntry.findMany.mockResolvedValue([{ toolId: 'pdf/comprimir', visitedAt: new Date(1000) }]);
      const service = new SyncService(prisma as unknown as PrismaService);

      expect(await service.getHistory(1)).toEqual([{ toolId: 'pdf/comprimir', visitedAt: 1000 }]);
    });

    it('records a visit and prunes beyond 15 entries', async () => {
      const prisma = createPrismaMock();
      prisma.historyEntry.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);
      const service = new SyncService(prisma as unknown as PrismaService);

      await service.recordVisit(1, 'pdf/comprimir');

      expect(prisma.historyEntry.upsert).toHaveBeenCalledWith({
        where: { userId_toolId: { userId: 1, toolId: 'pdf/comprimir' } },
        update: { visitedAt: expect.any(Date) },
        create: { userId: 1, toolId: 'pdf/comprimir', visitedAt: expect.any(Date) },
      });
      expect(prisma.historyEntry.deleteMany).toHaveBeenCalledWith({ where: { userId: 1, id: { notIn: [1, 2] } } });
    });

    it('clears the history', async () => {
      const prisma = createPrismaMock();
      const service = new SyncService(prisma as unknown as PrismaService);

      await service.clearHistory(1);

      expect(prisma.historyEntry.deleteMany).toHaveBeenCalledWith({ where: { userId: 1 } });
    });
  });

  describe('migrate', () => {
    it('upserts every favorite from the local list', async () => {
      const prisma = createPrismaMock();
      prisma.historyEntry.findMany.mockResolvedValue([]);
      const service = new SyncService(prisma as unknown as PrismaService);

      await service.migrate(1, ['pdf/comprimir', 'pdf/juntar'], []);

      expect(prisma.favorite.upsert).toHaveBeenCalledTimes(2);
    });

    it('keeps the newer visit when the account already has a more recent one for the same tool', async () => {
      const prisma = createPrismaMock();
      const serverVisit = new Date(5000);
      prisma.historyEntry.findUnique.mockResolvedValue({ visitedAt: serverVisit });
      prisma.historyEntry.findMany.mockResolvedValue([]);
      const service = new SyncService(prisma as unknown as PrismaService);

      // visita local mais antiga que a que já está na conta
      await service.migrate(1, [], [{ toolId: 'pdf/comprimir', visitedAt: 1000 }]);

      expect(prisma.historyEntry.upsert).not.toHaveBeenCalled();
    });

    it('applies the local visit when the account has nothing for that tool yet', async () => {
      const prisma = createPrismaMock();
      prisma.historyEntry.findUnique.mockResolvedValue(null);
      prisma.historyEntry.findMany.mockResolvedValue([]);
      const service = new SyncService(prisma as unknown as PrismaService);

      await service.migrate(1, [], [{ toolId: 'pdf/comprimir', visitedAt: 1000 }]);

      expect(prisma.historyEntry.upsert).toHaveBeenCalledWith({
        where: { userId_toolId: { userId: 1, toolId: 'pdf/comprimir' } },
        update: { visitedAt: new Date(1000) },
        create: { userId: 1, toolId: 'pdf/comprimir', visitedAt: new Date(1000) },
      });
    });
  });
});
