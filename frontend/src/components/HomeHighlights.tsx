import { useLanguage } from '../context/useLanguage';
import { CATEGORIES } from '../tools';
import { HIGHLIGHT_IDS } from '../utils/highlightIds';
import { toolPath } from '../utils/routes';
import { resolveToolRef } from '../utils/toolSearch';
import { translateToolLabel } from '../utils/toolTranslations';
import { ToolLink } from './ToolLink';
import './HomeHighlights.css';

export function HomeHighlights({ onNavigate }: { onNavigate?: () => void }) {
  const { language, t } = useLanguage();

  return (
    <section className="home-highlights" aria-labelledby="home-highlights-title">
      <h2 id="home-highlights-title" className="home-highlights-title">
        {t.home.highlightsTitle}
      </h2>
      <ul className="home-highlights-list">
        {HIGHLIGHT_IDS.map((id) => {
          const ref = resolveToolRef(CATEGORIES, id);
          if (!ref) return null;
          return (
            <li key={id}>
              <ToolLink className="home-highlight" to={toolPath(ref.categoryId, ref.tool.id)} onNavigate={onNavigate}>
                <span className="home-highlight-icon" aria-hidden="true">
                  {ref.tool.icon}
                </span>
                <span>{translateToolLabel(language, ref.categoryId, ref.tool.id, ref.tool.label)}</span>
              </ToolLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
