import { useLanguage } from '../context/languageContextCore';
import { CATEGORIES } from '../tools';
import { getCategoryAccent, hexToRgba } from '../utils/categoryAccents';
import { translateCategoryLabel } from '../utils/i18n';
import { toolPath } from '../utils/routes';
import { resolveToolRef, type SearchableTool } from '../utils/toolSearch';
import { translateToolLabel } from '../utils/toolTranslations';
import { ToolLink } from './ToolLink';
import './PopularToolsSection.css';

/** Curadoria manual (não calculada por uso real — o site não tem
 * analytics, decisão deliberada de privacidade, ADR-024/§107.4) — uma
 * ferramenta bem conhecida por categoria, escolhida com o usuário
 * (§107.2, ADR-044). Atualizar essa lista à mão quando fizer sentido; não
 * existe fonte automática de "o que é popular" neste projeto. `remover-fundo`
 * (ADR-052) é a 9ª, adicionada a pedido do usuário — a ferramenta de IA mais
 * "tecnológica" do catálogo, boa vitrine pro visual novo desta seção. */
const POPULAR_TOOL_IDS = [
  'links/encurtar',
  'pdf/comprimir',
  'imagens/converter-comprimir-imagem',
  'imagens/remover-fundo',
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
 * "aparece só até você fazer algo" do restante do site.
 *
 * Visual "vidro escuro com brilho neon" (ADR-053, terceira rodada) —
 * diferente das duas tentativas anteriores (card claro), este desenho é
 * pensado desde o início pra zona cósmica escura em que a seção realmente
 * vive (mesma zona do `.tool-spotlight`, ver App.css): fundo semi-
 * transparente + `backdrop-filter: blur`, texto claro, cor de categoria só
 * na borda/brilho/selo — não precisa de nenhuma camada opaca por baixo,
 * porque a cor nunca precisa competir com um fundo claro que não existe
 * aqui. */
export function PopularToolsSection({ onNavigate }: PopularToolsSectionProps) {
  const { language, t: translations } = useLanguage();
  const t = translations.popularTools;
  const tools = POPULAR_TOOL_IDS.map((id) => resolveToolRef(CATEGORIES, id)).filter(
    (ref): ref is SearchableTool => ref !== null,
  );

  return (
    <section className="popular-tools">
      <h2>{t.title}</h2>
      <div className="popular-tools-grid">
        {tools.map((ref) => {
          const accent = getCategoryAccent(ref.categoryId);
          return (
            <ToolLink
              key={`${ref.categoryId}/${ref.tool.id}`}
              className="popular-tool-card"
              to={toolPath(ref.categoryId, ref.tool.id)}
              onNavigate={onNavigate}
              style={{
                borderColor: hexToRgba(accent, 0.45),
                boxShadow: `0 0 0 1px ${hexToRgba(accent, 0.08)} inset, 0 4px 18px ${hexToRgba(accent, 0.18)}`,
              }}
            >
              <span
                className="popular-tool-icon"
                aria-hidden="true"
                style={{ background: hexToRgba(accent, 0.16), borderColor: hexToRgba(accent, 0.5) }}
              >
                {ref.tool.icon}
              </span>
              <span className="popular-tool-text">
                <span className="popular-tool-label">{translateToolLabel(language, ref.categoryId, ref.tool.id, ref.tool.label)}</span>
                <span className="popular-tool-category" style={{ color: accent }}>
                  {translateCategoryLabel(language, ref.categoryId, ref.categoryLabel)}
                </span>
              </span>
            </ToolLink>
          );
        })}
      </div>
    </section>
  );
}
