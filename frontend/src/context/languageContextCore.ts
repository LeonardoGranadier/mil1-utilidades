import { createContext, useContext } from 'react';
import { TRANSLATIONS, type Language, type Translations } from '../utils/i18n';

export interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translations;
}

// Valor padrão (não `null`) — qualquer componente pode chamar `useLanguage()`
// mesmo fora de um `<LanguageProvider>` (ex.: um teste isolado de uma única
// ferramenta) e recebe PT, o mesmo comportamento que o antigo parâmetro
// `language = 'pt'` já dava (ADR-064) — evita precisar envolver todo teste
// num provider só pra renderizar o caso padrão.
export const DEFAULT_LANGUAGE_CONTEXT_VALUE: LanguageContextValue = { language: 'pt', setLanguage: () => {}, t: TRANSLATIONS.pt };

export const LanguageContext = createContext<LanguageContextValue>(DEFAULT_LANGUAGE_CONTEXT_VALUE);

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
