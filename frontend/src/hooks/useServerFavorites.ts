import { useCallback, useEffect, useState } from 'react';
import { addServerFavorite, getServerFavorites, removeServerFavorite } from '../services/sync';

/** Favoritos sincronizados por conta (ADR-040) — só busca/muda no backend
 * quando `enabled` (logado); com `enabled=false` fica um estado vazio e
 * inerte, pra `App.tsx` poder escolher entre esta versão e a local
 * (`useFavorites`, ADR-039) sem duplicar lógica de toggle em dois lugares. */
export function useServerFavorites(enabled: boolean) {
  // Guardado separado do valor exposto (`favorites`, derivado abaixo) —
  // `enabled=false` não precisa de um `setState` de reset dentro do efeito,
  // só não expõe o que já foi buscado antes (ex.: de quando esteve `true`).
  const [fetchedFavorites, setFetchedFavorites] = useState<string[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    getServerFavorites().then((result) => {
      if (!cancelled) setFetchedFavorites(result);
    });
    return () => {
      cancelled = true;
    };
    // refreshKey de propósito nas dependências: só serve pra forçar essa
    // busca de novo (`refetch`), não representa um valor lido aqui dentro.
  }, [enabled, refreshKey]);

  const favorites = enabled ? fetchedFavorites : [];

  const refetch = useCallback(() => setRefreshKey((key) => key + 1), []);

  const toggle = useCallback(
    // Lê de `fetchedFavorites` (estado estável), não do `favorites`
    // derivado (`enabled ? fetchedFavorites : []`) — este último vira uma
    // referência nova a cada render quando `enabled` é falso, o que faria
    // o `useCallback` memoizar de novo sem necessidade a cada render.
    // `toggle` só é chamado com `enabled=true` de qualquer forma (ver
    // App.tsx), onde os dois têm o mesmo valor.
    async (id: string) => {
      if (fetchedFavorites.includes(id)) {
        await removeServerFavorite(id);
        setFetchedFavorites((prev) => prev.filter((item) => item !== id));
      } else {
        await addServerFavorite(id);
        setFetchedFavorites((prev) => [...prev, id]);
      }
    },
    [fetchedFavorites],
  );

  return { favorites, toggle, refetch };
}
