import { CATEGORIES } from '../../tools';
import { resolveToolRef, type SearchableTool } from '../../utils/toolSearch';
import './InvestorOverview.css';

// Lista à mão (não "todo tool da categoria menos este") — deixa explícito
// quais ferramentas aparecem aqui, e em que ordem, em vez de depender da
// ordem de registro em tools.ts continuar sendo a certa pra sempre.
const OVERVIEW_TOOL_IDS = ['investidor/cotacao-b3', 'investidor/comparador-b3', 'investidor/ranking-b3'];

/** Tela de entrada da categoria "Investidor" — mostra as ferramentas reais
 * como cards, em vez de cair direto numa delas (diferente do resto do
 * site, que sempre abre na primeira ferramenta da categoria, ADR-025).
 * Ela mesma é só mais uma "ferramenta" da categoria (a primeira, ver
 * tools.ts) — não exige nenhuma lógica nova em App.tsx. */
export function InvestorOverview() {
  const tools = OVERVIEW_TOOL_IDS.map((id) => resolveToolRef(CATEGORIES, id)).filter(
    (ref): ref is SearchableTool => ref !== null,
  );

  return (
    <div className="investor-overview-grid">
      {tools.map((ref) => (
        <a key={ref.tool.id} className="investor-overview-card" href={`#${ref.categoryId}/${ref.tool.id}`}>
          <span className="investor-overview-icon" aria-hidden="true">
            {ref.tool.icon}
          </span>
          <span className="investor-overview-label">{ref.tool.label}</span>
          <span className="investor-overview-subtitle">{ref.tool.subtitle}</span>
        </a>
      ))}
    </div>
  );
}
