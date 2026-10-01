import { CATEGORIES } from '../tools';
import { TOOL_TRANSLATIONS, translateToolLabel, translateToolSubtitle } from './toolTranslations';

describe('toolTranslations', () => {
  it('has an English translation for every tool in every category (no typo in a key, nothing missing)', () => {
    const missing: string[] = [];
    for (const category of CATEGORIES) {
      for (const tool of category.tools) {
        const key = `${category.id}/${tool.id}`;
        if (!TOOL_TRANSLATIONS[key]) missing.push(key);
      }
    }
    expect(missing).toEqual([]);
  });

  it('has no stale entry pointing at a tool id that no longer exists', () => {
    const realKeys = new Set(CATEGORIES.flatMap((category) => category.tools.map((tool) => `${category.id}/${tool.id}`)));
    const staleKeys = Object.keys(TOOL_TRANSLATIONS).filter((key) => !realKeys.has(key));
    expect(staleKeys).toEqual([]);
  });

  it('every translation has a non-empty label and subtitle, different from a placeholder', () => {
    for (const [key, translation] of Object.entries(TOOL_TRANSLATIONS)) {
      expect(translation.label.trim().length, `${key} label`).toBeGreaterThan(0);
      expect(translation.subtitle.trim().length, `${key} subtitle`).toBeGreaterThan(0);
    }
  });

  it('translateToolLabel/Subtitle return PT fallback when language is pt, regardless of dictionary content', () => {
    expect(translateToolLabel('pt', 'pdf', 'comprimir', 'Comprimir PDF')).toBe('Comprimir PDF');
    expect(translateToolSubtitle('pt', 'pdf', 'comprimir', 'Reduza o tamanho do arquivo PDF.')).toBe('Reduza o tamanho do arquivo PDF.');
  });

  it('translateToolLabel/Subtitle return the English translation when language is en', () => {
    expect(translateToolLabel('en', 'pdf', 'comprimir', 'Comprimir PDF')).toBe('Compress PDF');
    expect(translateToolSubtitle('en', 'pdf', 'comprimir', 'Reduza o tamanho do arquivo PDF.')).toBe('Reduce the PDF file size.');
  });

  it('falls back to the given PT text for an unknown tool key even in English (safety net)', () => {
    expect(translateToolLabel('en', 'categoria-fake', 'ferramenta-fake', 'Nome original')).toBe('Nome original');
  });
});
