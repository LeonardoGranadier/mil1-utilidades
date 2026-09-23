const STORAGE_KEY = 'mil1:history';
const MAX_ENTRIES = 15;

export interface HistoryEntry {
  id: string; // "categoriaId/ferramentaId"
  visitedAt: number; // epoch ms
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is HistoryEntry => item && typeof item.id === 'string' && typeof item.visitedAt === 'number',
    );
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // localStorage bloqueado — histórico é conveniência, falha silenciosa.
  }
}

/** Registra uma visita — move pro topo se já existia (não duplica a mesma
 * ferramenta na lista), corta em `MAX_ENTRIES` (mais recente primeiro). */
export function recordVisit(id: string, now: number = Date.now()): HistoryEntry[] {
  const withoutCurrent = getHistory().filter((entry) => entry.id !== id);
  const next = [{ id, visitedAt: now }, ...withoutCurrent].slice(0, MAX_ENTRIES);
  saveHistory(next);
  return next;
}

export function clearHistory(): void {
  saveHistory([]);
}
