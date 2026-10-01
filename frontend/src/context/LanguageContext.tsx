import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { getLanguage, setLanguage as persistLanguage, TRANSLATIONS, type Language } from '../utils/i18n';
import { LanguageContext, type LanguageContextValue } from './languageContextCore';

/** Provedor único de idioma (ADR-067) — antes (`hooks/useLanguage.ts`,
 * ADR-064) cada chamada do hook tinha seu próprio `useState` local, o que
 * só funcionava porque `App.tsx` era a única fonte de verdade e repassava
 * `language` via prop pra cada componente de chrome (`SearchBar`,
 * `FavoritesPanel` etc.). Virar Context é o que permite qualquer uma das
 * ~90 ferramentas (tradução de conteúdo começando nesta ADR) consumir o
 * idioma atual direto — sem precisar que `App.tsx` repasse a prop através
 * do componente ativo (`ActiveComponent`), que nunca recebe props hoje. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getLanguage);

  const changeLanguage = useCallback((next: Language) => {
    persistLanguage(next);
    setLanguageState(next);
  }, []);

  const value = useMemo<LanguageContextValue>(() => ({ language, setLanguage: changeLanguage, t: TRANSLATIONS[language] }), [language, changeLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
