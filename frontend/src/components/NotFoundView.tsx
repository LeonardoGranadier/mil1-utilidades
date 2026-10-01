import { TRANSLATIONS, type Language } from '../utils/i18n';
import { PopularToolsSection } from './PopularToolsSection';
import { SearchBar } from './SearchBar';
import './NotFoundView.css';

interface NotFoundViewProps {
  language?: Language;
}

/** Mostrado quando o hash aponta pra uma categoria/ferramenta que não
 * existe (link quebrado, favorito antigo de uma ferramenta removida,
 * erro de digitação) — ver App.tsx `parseHash()`. Antes disso, qualquer
 * hash inválido caía silenciosamente na ferramenta padrão, sem avisar
 * nada (achado real reportado como item do backlog, §106.1/ADR-045: uma
 * URL errada merece dizer isso, não fingir que era a intenção). */
export function NotFoundView({ language = 'pt' }: NotFoundViewProps) {
  const t = TRANSLATIONS[language].notFound;
  return (
    <section className="not-found-view">
      <div className="not-found-icon" aria-hidden="true">
        🔍
      </div>
      <h1>{t.title}</h1>
      <p>{t.message}</p>

      <div className="not-found-search">
        <SearchBar id="global-search-not-found" language={language} />
      </div>

      <PopularToolsSection language={language} />
    </section>
  );
}
