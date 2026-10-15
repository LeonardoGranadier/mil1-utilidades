import { ToolLink } from '../../components/ToolLink';
import { useLanguage } from '../../context/useLanguage';
import { CATEGORIES } from '../../tools';
import { hexToRgba, MATRIX_GREEN } from '../../utils/categoryAccents';
import { toolPath } from '../../utils/routes';
import { resolveToolRef, type SearchableTool } from '../../utils/toolSearch';
import { translateToolLabel, translateToolSubtitle } from '../../utils/toolTranslations';
import './InvestorOverview.css';

// Lista à mão (não "todo tool da categoria menos este") — deixa explícito
// quais ferramentas aparecem aqui, e em que ordem, em vez de depender da
// ordem de registro em tools.ts continuar sendo a certa pra sempre. Cor por
// ferramenta (não por categoria — as 3 são "investidor") só pra dar
// variedade visual ao grupo.
const OVERVIEW_TOOLS: { id: string; accent: string }[] = [
  { id: 'investidor/cotacao-b3', accent: MATRIX_GREEN },
  { id: 'investidor/comparador-b3', accent: MATRIX_GREEN },
  { id: 'investidor/ranking-b3', accent: MATRIX_GREEN },
];

/** Tela de entrada da categoria "Investidor" — mostra as ferramentas reais
 * como cards, em vez de cair direto numa delas (diferente do resto do
 * site, que sempre abre na primeira ferramenta da categoria, ADR-025).
 * Ela mesma é só mais uma "ferramenta" da categoria (a primeira, ver
 * tools.ts) — não exige nenhuma lógica nova em App.tsx.
 *
 * Visual "vidro escuro com brilho neon" (ADR-055), mesmo tratamento da
 * PopularToolsSection (ADR-053) — esta tela vive na mesma zona cósmica
 * escura da home (`.tool-spotlight`), então o mesmo desenho pensado pra
 * fundo escuro se aplica sem adaptação. */
export function InvestorOverview() {
  const { language } = useLanguage();
  const tools = OVERVIEW_TOOLS.map(({ id, accent }) => {
    const ref = resolveToolRef(CATEGORIES, id);
    return ref ? { ref, accent } : null;
  }).filter((entry): entry is { ref: SearchableTool; accent: string } => entry !== null);

  return (
    <div className="investor-overview-grid">
      {tools.map(({ ref, accent }) => (
        <ToolLink
          key={ref.tool.id}
          className="investor-overview-card"
          to={toolPath(ref.categoryId, ref.tool.id)}
          style={{
            borderColor: hexToRgba(accent, 0.45),
            boxShadow: `0 0 0 1px ${hexToRgba(accent, 0.08)} inset, 0 4px 18px ${hexToRgba(accent, 0.18)}`,
          }}
        >
          <span
            className="investor-overview-icon"
            aria-hidden="true"
            style={{ background: hexToRgba(accent, 0.16), borderColor: hexToRgba(accent, 0.5) }}
          >
            {ref.tool.icon}
          </span>
          <span className="investor-overview-label">{translateToolLabel(language, ref.categoryId, ref.tool.id, ref.tool.label)}</span>
          <span className="investor-overview-subtitle">{translateToolSubtitle(language, ref.categoryId, ref.tool.id, ref.tool.subtitle)}</span>
        </ToolLink>
      ))}
    </div>
  );
}
