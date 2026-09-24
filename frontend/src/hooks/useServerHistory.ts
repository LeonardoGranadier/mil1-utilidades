import { useCallback, useEffect, useState } from 'react';
import { clearServerHistory, getServerHistory, recordServerVisit, type SyncHistoryEntry } from '../services/sync';

const MAX_ENTRIES = 15;

/** Histórico sincronizado por conta (ADR-040) — mesmo espírito do
 * `useServerFavorites`: inerte enquanto `enabled=false`, sem `setState` de
 * reset dentro do efeito (`history` é derivado, ver abaixo). */
export function useServerHistory(enabled: boolean) {
  const [fetchedHistory, setFetchedHistory] = useState<SyncHistoryEntry[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    getServerHistory().then((result) => {
      if (!cancelled) setFetchedHistory(result);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, refreshKey]);

  const history = enabled ? fetchedHistory : [];

  const refetch = useCallback(() => setRefreshKey((key) => key + 1), []);

  const record = useCallback(async (id: string) => {
    await recordServerVisit(id);
    setFetchedHistory((prev) => [{ id, visitedAt: Date.now() }, ...prev.filter((entry) => entry.id !== id)].slice(0, MAX_ENTRIES));
  }, []);

  const clear = useCallback(async () => {
    await clearServerHistory();
    setFetchedHistory([]);
  }, []);

  return { history, record, clear, refetch };
}
