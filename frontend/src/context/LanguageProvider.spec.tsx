import { act, renderHook } from '@testing-library/react';
import { LanguageProvider } from './LanguageProvider';
import { useLanguage } from './useLanguage';

describe('LanguageProvider/useLanguage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to Portuguese when used without a provider (isolated component test)', () => {
    const { result } = renderHook(() => useLanguage());
    expect(result.current.language).toBe('pt');
    expect(result.current.t.categories.imagens).toBe('Imagens');
  });

  it('starts with whatever is already in localStorage when wrapped in a provider', () => {
    localStorage.setItem('mil1:language', 'en');
    const { result } = renderHook(() => useLanguage(), { wrapper: LanguageProvider });
    expect(result.current.language).toBe('en');
  });

  it('re-renders every consumer with the new language after calling setLanguage', () => {
    const { result } = renderHook(() => useLanguage(), { wrapper: LanguageProvider });

    act(() => result.current.setLanguage('en'));

    expect(result.current.language).toBe('en');
    expect(result.current.t.categories.imagens).toBe('Images');
    expect(localStorage.getItem('mil1:language')).toBe('en');
  });
});
