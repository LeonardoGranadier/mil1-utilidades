import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import { CATEGORIES } from '../tools';
import { translateCategoryLabel } from '../utils/i18n';
import { toolPath } from '../utils/routes';
import { resolveToolRef, type SearchableTool } from '../utils/toolSearch';
import { translateToolLabel } from '../utils/toolTranslations';
import { ToolLink } from './ToolLink';
import './HeaderPanels.css';

interface FavoritesPanelProps {
  favorites: string[];
  onToggle: (id: string) => void;
  onNavigate?: () => void;
}

/** Painel do cabeçalho (ícone ⭐) com a lista de ferramentas favoritadas —
 * o estado em si (`favorites`) vive no `App.tsx` (`useFavorites`), esse
 * componente só exibe e navega. Mesmo padrão de abrir/fechar do
 * `SearchBar` (clique fora, Esc). */
export function FavoritesPanel({ favorites, onToggle, onNavigate }: FavoritesPanelProps) {
  const { language, t: translations } = useLanguage();
  const t = translations.favoritesPanel;
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onClickOutside(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const resolved = favorites
    .map((id) => resolveToolRef(CATEGORIES, id))
    .filter((ref): ref is SearchableTool => ref !== null);

  return (
    <div className="header-panel" ref={containerRef}>
      <button
        type="button"
        className="header-panel-trigger"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={t.title}
        title={t.title}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">⭐</span>
        {/* Rótulo visível só na instância do cabeçalho (telas largas) —
            some no menu mobile por espaço (ver .mobile-menu-panels em
            HeaderPanels.css). O aria-label acima garante o nome acessível
            do botão mesmo com o rótulo escondido via display:none. */}
        <span className="header-panel-trigger-label" aria-hidden="true">
          {t.title}
        </span>
        {favorites.length > 0 && <span className="header-panel-badge">{favorites.length}</span>}
      </button>

      {open && (
        <div className="header-panel-dropdown">
          <h4>{t.title}</h4>
          {resolved.length === 0 ? (
            <p className="header-panel-empty">{t.empty}</p>
          ) : (
            <ul>
              {resolved.map((ref) => {
                const toolLabel = translateToolLabel(language, ref.categoryId, ref.tool.id, ref.tool.label);
                return (
                  <li key={`${ref.categoryId}/${ref.tool.id}`}>
                    <ToolLink
                      to={toolPath(ref.categoryId, ref.tool.id)}
                      onNavigate={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                    >
                      <span aria-hidden="true">{ref.tool.icon}</span>
                      <span className="header-panel-item-text">
                        <strong>{toolLabel}</strong>
                        <small>{translateCategoryLabel(language, ref.categoryId, ref.categoryLabel)}</small>
                      </span>
                    </ToolLink>
                    <button
                      type="button"
                      className="header-panel-remove"
                      aria-label={t.removeAria(toolLabel)}
                      onClick={() => onToggle(`${ref.categoryId}/${ref.tool.id}`)}
                    >
                      ✕
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
