import { getLanguage, setLanguage, translateCategoryLabel, TRANSLATIONS } from './i18n';

describe('i18n', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to Portuguese when nothing is stored', () => {
    expect(getLanguage()).toBe('pt');
  });

  it('persists the chosen language across separate reads', () => {
    setLanguage('en');
    expect(getLanguage()).toBe('en');
  });

  it('falls back to Portuguese for a corrupted/unknown stored value', () => {
    localStorage.setItem('mil1:language', 'fr');
    expect(getLanguage()).toBe('pt');
  });

  it('every category id has both a pt and an en translation', () => {
    const ptIds = Object.keys(TRANSLATIONS.pt.categories).sort();
    const enIds = Object.keys(TRANSLATIONS.en.categories).sort();
    expect(enIds).toEqual(ptIds);
  });

  it('translateCategoryLabel returns the translated label for a known id', () => {
    expect(translateCategoryLabel('en', 'imagens', 'Imagens')).toBe('Images');
    expect(translateCategoryLabel('pt', 'imagens', 'Imagens')).toBe('Imagens');
  });

  it('translateCategoryLabel falls back to the given label for an unknown id', () => {
    expect(translateCategoryLabel('en', 'categoria-inexistente', 'Categoria X')).toBe('Categoria X');
  });
});
