import { useCallback, useState } from 'react';
import { getLanguage, setLanguage, TRANSLATIONS, type Language } from '../utils/i18n';

/** Camada reativa fina sobre `utils/i18n.ts` — mesmo padrão de `useFavorites`
 * (o `localStorage` em si não notifica re-render nenhum, então o estado
 * precisa viver aqui). */
export function useLanguage() {
  const [language, setLanguageState] = useState<Language>(getLanguage);

  const changeLanguage = useCallback((next: Language) => {
    setLanguage(next);
    setLanguageState(next);
  }, []);

  return { language, setLanguage: changeLanguage, t: TRANSLATIONS[language] };
}
