import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import { CATEGORIES } from '../tools';
import { formatRelativeTime } from '../utils/formatRelativeTime';
import type { HistoryEntry } from '../utils/history';
import { toolPath } from '../utils/routes';
import { resolveToolRef } from '../utils/toolSearch';
import { translateToolLabel } from '../utils/toolTranslations';
import { ToolLink } from './ToolLink';
import './HeaderPanels.css';

interface HistoryPanelProps {
  history: HistoryEntry[];
  onClear: () => void;
  onNavigate?: () => void;
}

/** Painel do cabeçalho (ícone 🕐) com as últimas ferramentas visitadas —
 * mesmo padrão do `FavoritesPanel`/`SearchBar` (estado vem de fora, só
 * exibe/navega; abre/fecha com clique fora ou Esc). */
export function HistoryPanel({ history, onClear, onNavigate }: HistoryPanelProps) {
  const { language, t: translations } = useLanguage();
  const t = translations.historyPanel;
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
        <span aria-hidden="true">🕐</span>
        {/* Rótulo visível só na instância do cabeçalho (telas largas) —
            some no menu mobile por espaço (ver .mobile-menu-panels em
            HeaderPanels.css). O aria-label acima garante o nome acessível
            do botão mesmo com o rótulo escondido via display:none. */}
        <span className="header-panel-trigger-label" aria-hidden="true">
          {t.title}
        </span>
      </button>

      {open && (
        <div className="header-panel-dropdown">
          <div className="header-panel-title-row">
            <h4>{t.title}</h4>
            {history.length > 0 && (
              <button type="button" className="header-panel-clear" onClick={onClear}>
                {t.clear}
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="header-panel-empty">{t.empty}</p>
          ) : (
            <ul>
              {history.map((entry) => {
                const ref = resolveToolRef(CATEGORIES, entry.id);
                if (!ref) return null;
                return (
                  <li key={entry.id}>
                    <ToolLink
                      to={toolPath(ref.categoryId, ref.tool.id)}
                      onNavigate={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                    >
                      <span aria-hidden="true">{ref.tool.icon}</span>
                      <span className="header-panel-item-text">
                        <strong>{translateToolLabel(language, ref.categoryId, ref.tool.id, ref.tool.label)}</strong>
                        <small>{formatRelativeTime(entry.visitedAt, undefined, language)}</small>
                      </span>
                    </ToolLink>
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
