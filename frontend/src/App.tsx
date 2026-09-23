import { useEffect, useRef, useState } from 'react';
import { DonateButton } from './components/DonateButton';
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

  const activeCategory = CATEGORIES.find((c) => c.id === active.categoryId) ?? CATEGORIES[0];
  const activeTool = activeCategory.tools.find((t) => t.id === active.toolId) ?? activeCategory.tools[0];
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

          <div className="site-header-right">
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

      <main className="page">
        {/* Título grande em destaque (estilo referência) em vez do ícone +
            legenda pequenos de antes — o nome da ferramenta some do card
            interno (escondido por CSS, ver .tool-spotlight section > h3
            em App.css) pra não duplicar o mesmo texto duas vezes. */}
        <section className="tool-spotlight" key={activeTool.id}>
          <div className="tool-spotlight-icon" aria-hidden="true">
            {activeTool.icon}
          </div>
          <h1 className="tool-spotlight-title">{activeTool.label}</h1>
          <p className="tool-spotlight-subtitle">{activeTool.subtitle}</p>
          <ActiveComponent />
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
