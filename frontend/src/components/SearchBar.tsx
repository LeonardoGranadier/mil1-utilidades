import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import { CATEGORIES } from '../tools';
import { translateCategoryLabel } from '../utils/i18n';
import { navigate, toolPath } from '../utils/routes';
import { buildSearchIndex, searchTools, type SearchResult } from '../utils/toolSearch';
import { translateToolLabel } from '../utils/toolTranslations';
import { ToolLink } from './ToolLink';
import './SearchBar.css';

// Construído uma vez — CATEGORIES é estático em tempo de execução, não
// precisa recalcular a cada tecla digitada nem a cada instância do
// componente (ele aparece 2x: cabeçalho desktop e menu lateral mobile).
const SEARCH_INDEX = buildSearchIndex(CATEGORIES);

interface SearchBarProps {
  id: string;
  onNavigate?: () => void;
  /** `hero` (ADR-082): versão grande da home, com rótulo visível ("O que
   * você quer fazer hoje?") e placeholder com exemplos. Mesma busca, mesmo
   * teclado — só muda a apresentação. */
  variant?: 'compact' | 'hero';
}

/** Busca global de ferramentas — usada tanto no cabeçalho (telas largas)
 * quanto dentro do menu lateral (telas estreitas, ver App.tsx). Navega via
 * `navigate()`/`ToolLink` (ADR-065), mesmo mecanismo de qualquer link
 * interno do site. */
export function SearchBar({ id, onNavigate, variant = 'compact' }: SearchBarProps) {
  const isHero = variant === 'hero';
  const { language, t: translations } = useLanguage();
  const t = translations.search;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = query.trim() ? searchTools(SEARCH_INDEX, query, language) : [];

  function handleQueryChange(value: string) {
    setQuery(value);
    setOpen(true);
    setHighlightedIndex(0);
  }

  useEffect(() => {
    if (!open) return;

    function onClickOutside(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  function handleSelect(result: SearchResult) {
    navigate(toolPath(result.categoryId, result.tool.id));
    setQuery('');
    setOpen(false);
    onNavigate?.();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open || results.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      handleSelect(results[highlightedIndex]);
    }
  }

  return (
    <div className={isHero ? 'global-search global-search--hero' : 'global-search'} ref={containerRef}>
      <label htmlFor={id} className={isHero ? 'global-search-hero-label' : 'sr-only'}>
        {isHero ? t.heroLabel : t.label}
      </label>
      <input
        id={id}
        type="search"
        placeholder={isHero ? t.heroPlaceholder : t.placeholder}
        autoComplete="off"
        value={query}
        onChange={(event) => handleQueryChange(event.target.value)}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls={`${id}-results`}
      />

      {open && query.trim() && (
        <ul className="global-search-results" role="listbox" id={`${id}-results`}>
          {results.length === 0 ? (
            <li className="global-search-empty">{t.noResults}</li>
          ) : (
            results.map((result, index) => (
              <li key={`${result.categoryId}/${result.tool.id}`}>
                <ToolLink
                  to={toolPath(result.categoryId, result.tool.id)}
                  role="option"
                  aria-selected={index === highlightedIndex}
                  className={index === highlightedIndex ? 'highlighted' : undefined}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onNavigate={() => {
                    setQuery('');
                    setOpen(false);
                    onNavigate?.();
                  }}
                >
                  <span aria-hidden="true">{result.tool.icon}</span>
                  <span className="global-search-result-text">
                    <strong>{translateToolLabel(language, result.categoryId, result.tool.id, result.tool.label)}</strong>
                    <small>{translateCategoryLabel(language, result.categoryId, result.categoryLabel)}</small>
                  </span>
                </ToolLink>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
