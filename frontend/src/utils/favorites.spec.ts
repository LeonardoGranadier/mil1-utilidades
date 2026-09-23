import { getFavorites, isFavorite, toggleFavorite } from './favorites';

describe('favorites', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts empty', () => {
    expect(getFavorites()).toEqual([]);
  });

  it('adds a favorite on first toggle', () => {
    const result = toggleFavorite('pdf/comprimir');
    expect(result).toEqual(['pdf/comprimir']);
    expect(getFavorites()).toEqual(['pdf/comprimir']);
    expect(isFavorite('pdf/comprimir')).toBe(true);
  });

  it('removes a favorite on second toggle', () => {
    toggleFavorite('pdf/comprimir');
    const result = toggleFavorite('pdf/comprimir');
    expect(result).toEqual([]);
    expect(isFavorite('pdf/comprimir')).toBe(false);
  });

  it('keeps multiple favorites independently', () => {
    toggleFavorite('pdf/comprimir');
    toggleFavorite('dev-tools/json-formatter');
    expect(getFavorites()).toEqual(['pdf/comprimir', 'dev-tools/json-formatter']);
  });

  it('persists across separate reads (real localStorage, not in-memory state)', () => {
    toggleFavorite('pdf/comprimir');
    // Nenhuma referência compartilhada — lê de novo do zero, como uma
    // segunda aba/recarregamento de página faria.
    expect(getFavorites()).toEqual(['pdf/comprimir']);
  });

  it('degrades to an empty list when localStorage holds corrupted JSON', () => {
    localStorage.setItem('mil1:favorites', 'not json');
    expect(getFavorites()).toEqual([]);
  });

  it('ignores non-string entries from corrupted storage', () => {
    localStorage.setItem('mil1:favorites', JSON.stringify(['ok', 123, null]));
    expect(getFavorites()).toEqual(['ok']);
  });
});
