import { apiDelete, apiGet, apiPostVoid } from './api';

export interface SyncHistoryEntry {
  id: string;
  visitedAt: number;
}

interface WireHistoryEntry {
  toolId: string;
  visitedAt: number;
}

export function getServerFavorites(): Promise<string[]> {
  return apiGet('/sync/favorites');
}

export function addServerFavorite(toolId: string): Promise<void> {
  return apiPostVoid('/sync/favorites', { toolId });
}

export function removeServerFavorite(toolId: string): Promise<void> {
  return apiDelete(`/sync/favorites/${encodeURIComponent(toolId)}`);
}

// O backend fala "toolId" (nome do campo no Prisma) — convertido pra "id"
// aqui na borda, mesma forma que `utils/history.ts` (local, ADR-039) já
// usa, pro resto do frontend (HistoryPanel etc.) não precisar saber que
// existem dois nomes diferentes pra mesma coisa.
export async function getServerHistory(): Promise<SyncHistoryEntry[]> {
  const entries = await apiGet<WireHistoryEntry[]>('/sync/history');
  return entries.map((entry) => ({ id: entry.toolId, visitedAt: entry.visitedAt }));
}

export function recordServerVisit(id: string): Promise<void> {
  return apiPostVoid('/sync/history', { toolId: id });
}

export function clearServerHistory(): Promise<void> {
  return apiDelete('/sync/history');
}

/** Chamado uma vez, logo depois do primeiro login (ADR-040) — traz o que
 * já estava só no `localStorage` (ADR-039) pra conta, sem perguntar. */
export function migrateLocalData(favorites: string[], history: SyncHistoryEntry[]): Promise<void> {
  return apiPostVoid('/sync/migrate', {
    favorites,
    history: history.map((entry) => ({ toolId: entry.id, visitedAt: entry.visitedAt })),
  });
}
