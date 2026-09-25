import { CATEGORIES } from '../tools';
import { resolveToolRef, type SearchableTool } from '../utils/toolSearch';
import './PopularToolsSection.css';

/** Curadoria manual (não calculada por uso real — o site não tem
 * analytics, decisão deliberada de privacidade, ADR-024/§107.4) — uma
 * ferramenta bem conhecida por categoria, escolhida com o usuário
 * (§107.2, ADR-044). Atualizar essa lista à mão quando fizer sentido; não
 * existe fonte automática de "o que é popular" neste projeto. */
const POPULAR_TOOL_IDS = [
  'links/encurtar',
  'pdf/comprimir',
  'imagens/converter-comprimir-imagem',
  'utilitarios/qr-code',
  'utilitarios/gerador-senha',
  'dev-tools/json-formatter',
  'matematica-financas/porcentagem',
  'produtividade/pomodoro',
];

interface PopularToolsSectionProps {
  onNavigate?: () => void;
}

/** Só aparece na "home" (hash vazio, ver App.tsx `isHomeView`) — some
 * assim que o usuário navega pra qualquer ferramenta, mesmo padrão de
 * "aparece só até você fazer algo" do restante do site. */
export function PopularToolsSection({ onNavigate }: PopularToolsSectionProps) {
  const tools = POPULAR_TOOL_IDS.map((id) => resolveToolRef(CATEGORIES, id)).filter(
    (ref): ref is SearchableTool => ref !== null,
  );

  return (
    <section className="popular-tools">
      <h2>⭐ Ferramentas populares</h2>
      <div className="popular-tools-grid">
        {tools.map((ref) => (
          <a
            key={`${ref.categoryId}/${ref.tool.id}`}
            className="popular-tool-card"
            href={`#${ref.categoryId}/${ref.tool.id}`}
            onClick={onNavigate}
          >
            <span className="popular-tool-icon" aria-hidden="true">
              {ref.tool.icon}
            </span>
            <span className="popular-tool-label">{ref.tool.label}</span>
            <span className="popular-tool-category">{ref.categoryLabel}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
