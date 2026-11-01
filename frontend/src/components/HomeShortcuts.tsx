import { useLanguage } from '../context/useLanguage';
import { CATEGORIES } from '../tools';
import { getCategoryAccent, hexToRgba } from '../utils/categoryAccents';
import { toolPath } from '../utils/routes';
import { resolveToolRef, type SearchableTool } from '../utils/toolSearch';
import { translateToolLabel } from '../utils/toolTranslations';
import { ToolLink } from './ToolLink';
import './HomeShortcuts.css';

const MAX_FAVORITES = 8;
const MAX_RECENT = 6;

interface HomeShortcutsProps {
  /** Ids "categoriaId/ferramentaId" — já resolvidos entre local e conta pelo App (ADR-039/040). */
  favorites: string[];
  /** Ids das visitas, mais recente primeiro. */
  recent: string[];
  onNavigate?: () => void;
}

function resolveAll(ids: string[]): SearchableTool[] {
  return ids.map((id) => resolveToolRef(CATEGORIES, id)).filter((ref): ref is SearchableTool => ref !== null);
}

/** Atalhos pessoais no alto da home (ADR-083): "Suas favoritas" e "Usadas
 * recentemente". Não renderiza nada para quem ainda não tem nenhum dos dois —
 * a home do visitante novo não muda. Recentes que já estão nos favoritos não
 * se repetem. */
export function HomeShortcuts({ favorites, recent, onNavigate }: HomeShortcutsProps) {
  const { language, t: translations } = useLanguage();
  const t = translations.homeShortcuts;

  const favoriteTools = resolveAll(favorites).slice(0, MAX_FAVORITES);
  const favoriteSet = new Set(favorites);
  const recentTools = resolveAll(recent.filter((id) => !favoriteSet.has(id))).slice(0, MAX_RECENT);

  if (favoriteTools.length === 0 && recentTools.length === 0) return null;

  function renderGroup(id: string, title: string, tools: SearchableTool[]) {
    if (tools.length === 0) return null;
    return (
      <div className="home-shortcuts-group" role="group" aria-labelledby={id}>
        <h2 id={id} className="home-shortcuts-title">
          {title}
        </h2>
        <ul className="home-shortcuts-list">
          {tools.map((ref) => {
            const accent = getCategoryAccent(ref.categoryId);
            return (
              <li key={`${ref.categoryId}/${ref.tool.id}`}>
                <ToolLink
                  className="home-shortcut"
                  to={toolPath(ref.categoryId, ref.tool.id)}
                  onNavigate={onNavigate}
                  style={{ borderColor: hexToRgba(accent, 0.45) }}
                >
                  <span aria-hidden="true">{ref.tool.icon}</span>
                  <span>{translateToolLabel(language, ref.categoryId, ref.tool.id, ref.tool.label)}</span>
                </ToolLink>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  return (
    <section className="home-shortcuts" aria-label={t.sectionLabel}>
      {renderGroup('home-shortcuts-favorites', t.favorites, favoriteTools)}
      {renderGroup('home-shortcuts-recent', t.recent, recentTools)}
    </section>
  );
}
