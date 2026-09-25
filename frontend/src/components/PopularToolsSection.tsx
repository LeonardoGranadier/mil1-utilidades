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

// Cor de destaque por categoria, só pra dar identidade visual aos cards
// (ADR-053) — não existe em nenhum outro lugar do site (`tools.ts` não tem
// campo de cor), de propósito: é um detalhe só desta vitrine, não uma
// mudança na estrutura de dados usada em todo o catálogo.
const CATEGORY_ACCENTS: Record<string, { bg: string; fg: string }> = {
  links: { bg: 'rgba(45, 212, 191, 0.28)', fg: '#0f766e' },
  imagens: { bg: 'rgba(244, 114, 182, 0.28)', fg: '#be185d' },
  pdf: { bg: 'rgba(251, 146, 60, 0.28)', fg: '#c2410c' },
  'audio-video': { bg: 'rgba(56, 189, 248, 0.28)', fg: '#0369a1' },
  'dev-tools': { bg: 'rgba(167, 139, 250, 0.28)', fg: '#6d28d9' },
  'matematica-financas': { bg: 'rgba(52, 211, 153, 0.28)', fg: '#047857' },
  produtividade: { bg: 'rgba(248, 113, 113, 0.28)', fg: '#b91c1c' },
  utilitarios: { bg: 'rgba(251, 191, 36, 0.28)', fg: '#b45309' },
  investidor: { bg: 'rgba(96, 165, 250, 0.28)', fg: '#1d4ed8' },
};
const DEFAULT_ACCENT = { bg: 'rgba(109, 40, 217, 0.22)', fg: 'var(--accent)' };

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
        {tools.map((ref) => {
          const accent = CATEGORY_ACCENTS[ref.categoryId] ?? DEFAULT_ACCENT;
          return (
            <a
              key={`${ref.categoryId}/${ref.tool.id}`}
              className="popular-tool-card"
              href={`#${ref.categoryId}/${ref.tool.id}`}
              onClick={onNavigate}
              // Duas camadas: o tom translúcido da categoria por cima de uma
              // base opaca (`var(--surface)`, na própria CSS) — sem a base,
              // o `rgba()` mistura com o fundo escuro por trás do card (a
              // seção "populares" vive na zona cósmica escura da home) em
              // vez de ficar num pastel claro. Achado só percebido numa
              // captura de tela real, mesma classe de erro do ADR-042.
              style={{ backgroundImage: `linear-gradient(${accent.bg}, ${accent.bg})` }}
            >
              <span className="popular-tool-icon" aria-hidden="true">
                {ref.tool.icon}
              </span>
              <span className="popular-tool-text">
                <span className="popular-tool-label">{ref.tool.label}</span>
                <span className="popular-tool-category" style={{ color: accent.fg }}>
                  {ref.categoryLabel}
                </span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
