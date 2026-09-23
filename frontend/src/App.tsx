import { Suspense, useEffect, useRef, useState } from 'react';
import { DonateButton } from './components/DonateButton';
import { FavoritesPanel } from './components/FavoritesPanel';
import { FavoriteToggleButton } from './components/FavoriteToggleButton';
import { HistoryPanel } from './components/HistoryPanel';
import { SearchBar } from './components/SearchBar';
import { useFavorites } from './hooks/useFavorites';
import { useHistory } from './hooks/useHistory';
import { getHealth } from './services/health';
import { CATEGORIES, type Category, type Tool } from './tools';
import './App.css';

type ApiState = { phase: 'loading' } | { phase: 'ok' } | { phase: 'error' };
type ActiveTool = { categoryId: string; toolId: string };

function parseHash(): ActiveTool {
  const [categoryId, toolId] = window.location.hash.replace(/^#/, '').split('/');
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const tool = category?.tools.find((t) => t.id === toolId);
  if (category && tool) return { categoryId: category.id, toolId: tool.id };
  return { categoryId: CATEGORIES[0].id, toolId: CATEGORIES[0].tools[0].id };
}

/** Colunas do menu suspenso — usa os grupos rotulados da categoria quando
 * existem (hoje só PDF); senão, uma coluna única sem rótulo com todas as
 * ferramentas, igual antes. */
function categoryColumns(category: Category): { label?: string; tools: Tool[] }[] {
  if (!category.groups) {
    return [{ tools: category.tools }];
  }
  return category.groups.map((group) => ({
    label: group.label,
    tools: group.toolIds
      .map((id) => category.tools.find((t) => t.id === id))
      .filter((t): t is Tool => t !== undefined),
  }));
}

function App() {
  const [apiState, setApiState] = useState<ApiState>({ phase: 'loading' });
  const [active, setActive] = useState<ActiveTool>(parseHash);
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedCategoryId, setMobileExpandedCategoryId] = useState<string | null>(null);
  const { favorites, isFavorite, toggle: toggleFavorite } = useFavorites();
  const { history, record: recordVisit, clear: clearHistory } = useHistory();

  useEffect(() => {
    getHealth()
      .then(() => setApiState({ phase: 'ok' }))
      .catch(() => setApiState({ phase: 'error' }));
  }, []);

  useEffect(() => {
    function onHashChange() {
      setActive(parseHash());
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Fecha o menu suspenso ao clicar fora dele ou apertar Esc — só liga o
  // listener enquanto algum menu está de fato aberto.
  useEffect(() => {
    if (!openCategoryId) return;

    function onClickOutside(event: MouseEvent) {
      if (!navRef.current?.contains(event.target as Node)) {
        setOpenCategoryId(null);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenCategoryId(null);
    }

    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openCategoryId]);

  // Menu lateral (só telas estreitas, ver App.css): fecha com Esc, trava a
  // rolagem do fundo enquanto aberto — mesmo padrão de qualquer overlay
  // de tela cheia (evita rolar o conteúdo por trás sem querer no toque).
  useEffect(() => {
    if (!mobileMenuOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    }

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const activeCategory = CATEGORIES.find((c) => c.id === active.categoryId) ?? CATEGORIES[0];
  const activeTool = activeCategory.tools.find((t) => t.id === active.toolId) ?? activeCategory.tools[0];
  const activeId = `${activeCategory.id}/${activeTool.id}`;

  // Registra a visita no histórico (ADR-039) — toda vez que a ferramenta
  // ativa muda, inclusive na carga inicial da página.
  useEffect(() => {
    recordVisit(activeId);
  }, [activeId, recordVisit]);
  const ActiveComponent = activeTool.Component;

  return (
    <>
      <div className="cosmic-bg" aria-hidden="true">
        <div className="cosmic-stars" />
      </div>

      {/* Mascotes — uma "estrela com carinha" de cada lado, só aparecem em
          telas largas o bastante pra sobrar espaço de verdade ao lado de
          .page (ver media query em App.css). Puramente decorativo. */}
      <div className="mascot mascot-left" aria-hidden="true">
        <div className="mascot-star" />
        <div className="mascot-face">
          <span className="mascot-eye mascot-eye-left" />
          <span className="mascot-eye mascot-eye-right" />
          <span className="mascot-mouth" />
        </div>
      </div>
      <div className="mascot mascot-right" aria-hidden="true">
        <div className="mascot-star" />
        <div className="mascot-face">
          <span className="mascot-eye mascot-eye-left" />
          <span className="mascot-eye mascot-eye-right" />
          <span className="mascot-mouth" />
        </div>
      </div>

      {/* Barra única no topo (logo + categorias + status/GitHub), estilo
          referência enviada pelo usuário (zendocs): uma só faixa, sem
          separação visual entre marca e navegação. "Sobre nós" e o
          seletor de idioma do mockup ficaram de fora: não existe página
          "Sobre" nem troca de idioma implementada, um link que não faz
          nada ao clicar seria pior do que não ter o link. */}
      <header className="site-header">
        <div className="site-header-inner">
          <div className="site-brand">
            {/* Só aparece em telas estreitas (ver App.css) — abre o menu
                lateral abaixo, que substitui a navegação em linha (que
                quebrava em 2+ linhas mal ajustadas com 5 categorias). */}
            <button
              type="button"
              className="mobile-menu-button"
              aria-label="Abrir menu de categorias"
              aria-haspopup="true"
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setMobileMenuOpen(true);
                setMobileExpandedCategoryId(activeCategory.id);
              }}
            >
              ☰
            </button>
            <img className="site-logo" src="/logo-mark.png" alt="" width={30} height={30} aria-hidden="true" />
            <span className="site-title">Mil1 Utilidades</span>
          </div>

          {/* Categoria com 1 ferramenta só navega direto (link normal); com
              mais de uma, o clique abre/fecha um menu suspenso abaixo,
              organizado em colunas quando a categoria define grupos (hoje
              só PDF) — estilo iLovePDF, mas com nossas cores. Fecha ao
              clicar fora, apertar Esc, ou escolher uma ferramenta. */}
          <nav className="category-nav" aria-label="Categorias de ferramentas" ref={navRef}>
            {CATEGORIES.map((category) => {
              const hasMenu = category.tools.length > 1;
              const isOpen = openCategoryId === category.id;
              const isActiveCategory = category.id === activeCategory.id;

              if (!hasMenu) {
                return (
                  <a
                    key={category.id}
                    href={`#${category.id}/${category.tools[0].id}`}
                    className={isActiveCategory ? 'active' : undefined}
                    aria-current={isActiveCategory ? 'true' : undefined}
                  >
                    {category.label}
                  </a>
                );
              }

              return (
                <div key={category.id} className="category-nav-item">
                  <button
                    type="button"
                    className={isActiveCategory ? 'active' : undefined}
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    onClick={() => setOpenCategoryId(isOpen ? null : category.id)}
                  >
                    {category.label}
                    <span className={`category-nav-chevron${isOpen ? ' open' : ''}`} aria-hidden="true">
                      ▾
                    </span>
                  </button>

                  {isOpen && (
                    <div className="category-dropdown" role="menu">
                      {categoryColumns(category).map((column, index) => (
                        <div className="category-dropdown-column" key={column.label ?? index}>
                          {column.label && <div className="category-dropdown-label">{column.label}</div>}
                          {column.tools.map((tool) => (
                            <a
                              key={tool.id}
                              href={`#${category.id}/${tool.id}`}
                              role="menuitem"
                              className={
                                isActiveCategory && tool.id === activeTool.id ? 'active' : undefined
                              }
                              onClick={() => setOpenCategoryId(null)}
                            >
                              <span aria-hidden="true">{tool.icon}</span> {tool.label}
                            </a>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Busca global (ADR-038) — some abaixo de 720px (ver SearchBar.css),
              onde a instância dentro do menu lateral (abaixo) assume. */}
          <div className="global-search-desktop">
            <SearchBar id="global-search-desktop" />
          </div>

          <div className="site-header-right">
            {/* Favoritos/Histórico (ADR-039) — some abaixo de 720px junto com
                a busca desktop; ambos também vivem dentro do menu lateral. */}
            <div className="header-panels-desktop">
              <FavoritesPanel favorites={favorites} onToggle={toggleFavorite} />
              <HistoryPanel history={history} onClear={clearHistory} />
            </div>
            <span className={`api-status api-status--${apiState.phase}`}>
              <span className="api-status-dot" aria-hidden="true" />
              {apiState.phase === 'loading' && 'Conectando…'}
              {apiState.phase === 'ok' && 'API online'}
              {apiState.phase === 'error' && 'API indisponível'}
            </span>
            <a
              className="site-header-link"
              href="https://github.com/LeonardoGranadier"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </header>

      {/* Menu lateral estilo Gmail (só telas estreitas — ver App.css),
          pedido explícito do usuário depois de ver a navegação em linha
          quebrando mal com 5 categorias no celular. Categoria com 1
          ferramenta navega direto; com mais de uma, expande/recolhe a
          lista de ferramentas dentro do próprio menu (acordeão) — sem
          colunas lado a lado (não cabem numa tela estreita), mas ainda
          respeitando os grupos rotulados quando a categoria define
          (`categoryColumns()`, mesma função do menu suspenso do desktop). */}
      <div
        className={`mobile-menu-backdrop${mobileMenuOpen ? ' open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />
      <nav className={`mobile-menu${mobileMenuOpen ? ' open' : ''}`} aria-label="Categorias de ferramentas (menu lateral)">
        <div className="mobile-menu-header">
          <span className="site-title">Mil1 Utilidades</span>
          <button type="button" className="mobile-menu-close" aria-label="Fechar menu" onClick={() => setMobileMenuOpen(false)}>
            ✕
          </button>
        </div>
        <div className="mobile-menu-search">
          <SearchBar id="global-search-mobile" onNavigate={() => setMobileMenuOpen(false)} />
        </div>
        <div className="mobile-menu-panels">
          <FavoritesPanel favorites={favorites} onToggle={toggleFavorite} onNavigate={() => setMobileMenuOpen(false)} />
          <HistoryPanel history={history} onClear={clearHistory} onNavigate={() => setMobileMenuOpen(false)} />
        </div>
        <div className="mobile-menu-body">
          {CATEGORIES.map((category) => {
            const hasMenu = category.tools.length > 1;
            const isActiveCategory = category.id === activeCategory.id;

            if (!hasMenu) {
              return (
                <a
                  key={category.id}
                  className={`mobile-menu-category${isActiveCategory ? ' active' : ''}`}
                  href={`#${category.id}/${category.tools[0].id}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span aria-hidden="true">{category.icon}</span> {category.label}
                </a>
              );
            }

            const isExpanded = mobileExpandedCategoryId === category.id;
            return (
              <div key={category.id}>
                <button
                  type="button"
                  className={`mobile-menu-category${isActiveCategory ? ' active' : ''}`}
                  aria-expanded={isExpanded}
                  onClick={() => setMobileExpandedCategoryId(isExpanded ? null : category.id)}
                >
                  <span aria-hidden="true">{category.icon}</span> {category.label}
                  <span className={`category-nav-chevron${isExpanded ? ' open' : ''}`} aria-hidden="true">
                    ▾
                  </span>
                </button>

                {isExpanded && (
                  <div className="mobile-menu-tools">
                    {categoryColumns(category).map((column, index) => (
                      <div key={column.label ?? index}>
                        {column.label && <div className="category-dropdown-label">{column.label}</div>}
                        {column.tools.map((tool) => (
                          <a
                            key={tool.id}
                            href={`#${category.id}/${tool.id}`}
                            className={isActiveCategory && tool.id === activeTool.id ? 'active' : undefined}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <span aria-hidden="true">{tool.icon}</span> {tool.label}
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      <main className="page">
        {/* Título grande em destaque (estilo referência) em vez do ícone +
            legenda pequenos de antes — o nome da ferramenta some do card
            interno (escondido por CSS, ver .tool-spotlight section > h3
            em App.css) pra não duplicar o mesmo texto duas vezes. */}
        <section className="tool-spotlight" key={activeTool.id}>
          <div className="tool-spotlight-icon" aria-hidden="true">
            {activeTool.icon}
          </div>
          <h1 className="tool-spotlight-title">
            {activeTool.label}
            <FavoriteToggleButton isFavorite={isFavorite(activeId)} onToggle={() => toggleFavorite(activeId)} />
          </h1>
          <p className="tool-spotlight-subtitle">{activeTool.subtitle}</p>
          {/* Só o Gerador de Pessoas é carregado sob demanda (ver tools.ts,
              ADR-031) — as outras 29 ferramentas renderizam na hora, sem
              nenhum estado de carregamento visível. */}
          <Suspense fallback={<p className="tool-loading">Carregando…</p>}>
            <ActiveComponent />
          </Suspense>
        </section>

        <footer className="page-footer">
          <div className="page-footer-links">
            <a href="/license.html">Licença</a>
            <a href="/privacy.html">Privacidade</a>
            <a href="/terms.html">Termos de uso</a>
            <a href="https://github.com/LeonardoGranadier" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
          <DonateButton />
        </footer>
      </main>
    </>
  );
}

export default App;
