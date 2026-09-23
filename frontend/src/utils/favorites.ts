const STORAGE_KEY = 'mil1:favorites';

/** IDs no formato "categoriaId/ferramentaId" — mesmo formato do hash de
 * navegação (ADR-025), então virar link é só prefixar com "#". */
export function getFavorites(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    // localStorage bloqueado (modo privado/config do navegador) ou JSON
    // corrompido — favoritos são conveniência, não crítico; degrada pra
    // "nenhum favorito" em vez de quebrar a página.
    return [];
  }
}

function saveFavorites(favorites: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // Mesmo caso acima — falha silenciosa.
  }
}

export function isFavorite(id: string): boolean {
  return getFavorites().includes(id);
}

/** Alterna o favorito e devolve a lista atualizada (útil pra hook de
 * estado reagir sem precisar reler o storage). */
export function toggleFavorite(id: string): string[] {
  const current = getFavorites();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  saveFavorites(next);
  return next;
}
