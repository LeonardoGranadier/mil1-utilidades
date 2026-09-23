import { act, renderHook } from '@testing-library/react';
import { useFavorites } from './useFavorites';

describe('useFavorites', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with whatever is already in localStorage', () => {
    localStorage.setItem('mil1:favorites', JSON.stringify(['pdf/comprimir']));
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual(['pdf/comprimir']);
    expect(result.current.isFavorite('pdf/comprimir')).toBe(true);
  });

  it('re-renders with the updated list after toggling', () => {
    const { result } = renderHook(() => useFavorites());

    act(() => result.current.toggle('pdf/comprimir'));
    expect(result.current.favorites).toEqual(['pdf/comprimir']);
    expect(result.current.isFavorite('pdf/comprimir')).toBe(true);

    act(() => result.current.toggle('pdf/comprimir'));
    expect(result.current.favorites).toEqual([]);
    expect(result.current.isFavorite('pdf/comprimir')).toBe(false);
  });
});
