import { useLanguage } from '../context/languageContextCore';
import { PopularToolsSection } from './PopularToolsSection';
import { SearchBar } from './SearchBar';
import './NotFoundView.css';

/** Mostrado quando o path aponta pra uma categoria/ferramenta que não
 * existe (link quebrado, favorito antigo de uma ferramenta removida, erro
 * de digitação) — ver App.tsx `parseActive()`. Antes disso, qualquer path
 * inválido caía silenciosamente na ferramenta padrão, sem avisar nada
 * (achado real reportado como item do backlog, §106.1/ADR-045: uma URL
 * errada merece dizer isso, não fingir que era a intenção). */
export function NotFoundView() {
  const { t: translations } = useLanguage();
  const t = translations.notFound;
  return (
    <section className="not-found-view">
      <div className="not-found-icon" aria-hidden="true">
        🔍
      </div>
      <h1>{t.title}</h1>
      <p>{t.message}</p>

      <div className="not-found-search">
        <SearchBar id="global-search-not-found" />
      </div>

      <PopularToolsSection />
    </section>
  );
}
