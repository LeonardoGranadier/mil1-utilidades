import { useCallback, useState } from 'react';
import { getFavorites, toggleFavorite } from '../utils/favorites';

/** Camada reativa fina sobre `utils/favorites.ts` — o `localStorage` em si
 * não notifica re-render nenhum, então o estado precisa viver aqui. */
export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(getFavorites);

  const toggle = useCallback((id: string) => {
    setFavorites(toggleFavorite(id));
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  return { favorites, isFavorite, toggle };
}
