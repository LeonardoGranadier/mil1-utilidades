import { act, renderHook } from '@testing-library/react';
import { useLanguage } from './useLanguage';

describe('useLanguage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with whatever is already in localStorage, defaulting to pt', () => {
    const { result } = renderHook(() => useLanguage());
    expect(result.current.language).toBe('pt');
    expect(result.current.t.categories.imagens).toBe('Imagens');
  });

  it('re-renders with the new language and translation dictionary after changing it', () => {
    const { result } = renderHook(() => useLanguage());

    act(() => result.current.setLanguage('en'));

    expect(result.current.language).toBe('en');
    expect(result.current.t.categories.imagens).toBe('Images');
    expect(localStorage.getItem('mil1:language')).toBe('en');
  });
});
