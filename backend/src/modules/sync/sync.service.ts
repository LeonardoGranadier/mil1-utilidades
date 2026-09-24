import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

const MAX_HISTORY_ENTRIES = 15;

export interface SyncHistoryEntry {
  toolId: string;
  visitedAt: number; // epoch ms — mesmo formato do `utils/history.ts` local (ADR-039)
}

@Injectable()
export class SyncService {
  constructor(private readonly prisma: PrismaService) {}

  async getFavorites(userId: number): Promise<string[]> {
    const favorites = await this.prisma.favorite.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } });
    return favorites.map((f) => f.toolId);
  }

  async addFavorite(userId: number, toolId: string): Promise<void> {
    await this.prisma.favorite.upsert({
      where: { userId_toolId: { userId, toolId } },
      update: {},
      create: { userId, toolId },
    });
  }

  async removeFavorite(userId: number, toolId: string): Promise<void> {
    await this.prisma.favorite.deleteMany({ where: { userId, toolId } });
  }

  async getHistory(userId: number): Promise<SyncHistoryEntry[]> {
    const entries = await this.prisma.historyEntry.findMany({
      where: { userId },
      orderBy: { visitedAt: 'desc' },
      take: MAX_HISTORY_ENTRIES,
    });
    return entries.map((entry) => ({ toolId: entry.toolId, visitedAt: entry.visitedAt.getTime() }));
  }

  async recordVisit(userId: number, toolId: string): Promise<void> {
    await this.prisma.historyEntry.upsert({
      where: { userId_toolId: { userId, toolId } },
      update: { visitedAt: new Date() },
      create: { userId, toolId, visitedAt: new Date() },
    });
    await this.pruneHistory(userId);
  }

  async clearHistory(userId: number): Promise<void> {
    await this.prisma.historyEntry.deleteMany({ where: { userId } });
  }

  /** Chamado uma vez no primeiro login (ver AuthController) — traz o que já
   * estava só no `localStorage` pra conta, sem perguntar (ADR-040). Ao
   * revisitar um `toolId` que a conta já tinha, fica com a visita mais
   * recente entre a local e a da conta (nunca "volta no tempo"). */
  async migrate(userId: number, favorites: string[], history: SyncHistoryEntry[]): Promise<void> {
    await Promise.all(
      favorites.map((toolId) =>
        this.prisma.favorite.upsert({
          where: { userId_toolId: { userId, toolId } },
          update: {},
          create: { userId, toolId },
        }),
      ),
    );

    for (const entry of history) {
      const existing = await this.prisma.historyEntry.findUnique({
        where: { userId_toolId: { userId, toolId: entry.toolId } },
      });
      const visitedAt = new Date(entry.visitedAt);
      if (!existing || existing.visitedAt < visitedAt) {
        await this.prisma.historyEntry.upsert({
          where: { userId_toolId: { userId, toolId: entry.toolId } },
          update: { visitedAt },
          create: { userId, toolId: entry.toolId, visitedAt },
        });
      }
    }

    await this.pruneHistory(userId);
  }

  private async pruneHistory(userId: number): Promise<void> {
    const toKeep = await this.prisma.historyEntry.findMany({
      where: { userId },
      orderBy: { visitedAt: 'desc' },
      take: MAX_HISTORY_ENTRIES,
      select: { id: true },
    });
    await this.prisma.historyEntry.deleteMany({
      where: { userId, id: { notIn: toKeep.map((entry) => entry.id) } },
    });
  }
}
