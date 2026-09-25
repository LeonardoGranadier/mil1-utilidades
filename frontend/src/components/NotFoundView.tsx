import { PopularToolsSection } from './PopularToolsSection';
import { SearchBar } from './SearchBar';
import './NotFoundView.css';

/** Mostrado quando o hash aponta pra uma categoria/ferramenta que não
 * existe (link quebrado, favorito antigo de uma ferramenta removida,
 * erro de digitação) — ver App.tsx `parseHash()`. Antes disso, qualquer
 * hash inválido caía silenciosamente na ferramenta padrão, sem avisar
 * nada (achado real reportado como item do backlog, §106.1/ADR-045: uma
 * URL errada merece dizer isso, não fingir que era a intenção). */
export function NotFoundView() {
  return (
    <section className="not-found-view">
      <div className="not-found-icon" aria-hidden="true">
        🔍
      </div>
      <h1>Não encontramos essa ferramenta.</h1>
      <p>O link pode estar quebrado, digitado errado, ou a ferramenta pode não existir mais.</p>

      <div className="not-found-search">
        <SearchBar id="global-search-not-found" />
      </div>

      <PopularToolsSection />
    </section>
  );
}
