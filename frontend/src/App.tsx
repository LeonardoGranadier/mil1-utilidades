import { useEffect, useRef, useState } from 'react';
import { useHoverCapable } from './hooks/useHoverCapable';
import { getHealth } from './services/health';
import { CATEGORIES } from './tools';
import './App.css';

/** Atraso antes de fechar o menu suspenso ao tirar o mouse — evita fechar
 * de vez ao passar pelo pequeno espaço vazio entre a aba e o menu embaixo
 * dela (técnica padrão de mega menu; sem isso, o gap conta como "saiu"). */
const DROPDOWN_CLOSE_DELAY_MS = 150;

type ApiState = { phase: 'loading' } | { phase: 'ok' } | { phase: 'error' };
type ActiveTool = { categoryId: string; toolId: string };

function parseHash(): ActiveTool {
  const [categoryId, toolId] = window.location.hash.replace(/^#/, '').split('/');
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const tool = category?.tools.find((t) => t.id === toolId);
  if (category && tool) return { categoryId: category.id, toolId: tool.id };
  return { categoryId: CATEGORIES[0].id, toolId: CATEGORIES[0].tools[0].id };
}

function App() {
  const [apiState, setApiState] = useState<ApiState>({ phase: 'loading' });
  const [active, setActive] = useState<ActiveTool>(parseHash);
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const supportsHover = useHoverCapable();
  const closeTimeoutRef = useRef<number | null>(null);

  function openDropdown(categoryId: string) {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenCategoryId(categoryId);
  }

  function scheduleCloseDropdown() {
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenCategoryId(null);
    }, DROPDOWN_CLOSE_DELAY_MS);
  }

  function closeDropdownNow() {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenCategoryId(null);
  }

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

      <header className="page-header">
        <h1>Mil1 Utilidades</h1>
        <p className="hero-tagline">Ferramentas rápidas de arquivo, sem cadastro.</p>
        <p className={`api-status api-status--${apiState.phase}`}>
          {apiState.phase === 'loading' && 'Conectando à API…'}
          {apiState.phase === 'ok' && 'API online'}
          {apiState.phase === 'error' && 'API indisponível'}
        </p>
      </header>

      {/* Barras de navegação full-bleed (largura inteira da tela) — em vez de
          ficarem presas à mesma largura máxima do conteúdo, o que sobrava
          como um retângulo escuro "flutuando" cercado de fundo cósmico vazio
          dos dois lados em monitores largos. O conteúdo interno (.nav-inner)
          continua centralizado na mesma largura de .page. */}
      <nav className="category-nav" aria-label="Categorias de ferramentas">
        <div className="nav-inner">
          {CATEGORIES.map((category) => {
            const hasDropdown = category.tools.length > 1;
            const isOpen = supportsHover && hasDropdown && openCategoryId === category.id;
            return (
              <div
                key={category.id}
                className="category-nav-item"
                onMouseEnter={() => hasDropdown && openDropdown(category.id)}
                onMouseLeave={scheduleCloseDropdown}
                onFocus={() => hasDropdown && openDropdown(category.id)}
                onBlur={scheduleCloseDropdown}
              >
                <a
                  href={`#${category.id}/${category.tools[0].id}`}
                  className={category.id === activeCategory.id ? 'active' : undefined}
                  aria-current={category.id === activeCategory.id ? 'true' : undefined}
                  aria-haspopup={hasDropdown ? 'true' : undefined}
                  aria-expanded={hasDropdown ? isOpen : undefined}
                  onClick={closeDropdownNow}
                >
                  <span aria-hidden="true">{category.icon}</span> {category.label}
                </a>

                {isOpen && (
                  <div className="category-dropdown" role="menu">
                    {category.tools.map((tool) => (
                      <a
                        key={tool.id}
                        href={`#${category.id}/${tool.id}`}
                        role="menuitem"
                        className={
                          activeCategory.id === category.id && tool.id === activeTool.id ? 'active' : undefined
                        }
                        onClick={closeDropdownNow}
                      >
                        {tool.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {!supportsHover && activeCategory.tools.length > 1 && (
        <nav className="tool-subnav" aria-label={`Ferramentas de ${activeCategory.label}`}>
          <div className="nav-inner">
            {activeCategory.tools.map((tool) => (
              <a
                key={tool.id}
                href={`#${activeCategory.id}/${tool.id}`}
                className={tool.id === activeTool.id ? 'active' : undefined}
                aria-current={tool.id === activeTool.id ? 'true' : undefined}
              >
                {tool.label}
              </a>
            ))}
          </div>
        </nav>
      )}

      <main className="page">
        <section className="tool-spotlight" key={activeTool.id}>
          <div className="tool-spotlight-icon" aria-hidden="true">
            {activeTool.icon}
          </div>
          <p className="tool-spotlight-subtitle">{activeTool.subtitle}</p>
          <ActiveComponent />
        </section>

        <footer className="page-footer">
          <a href="/license.html">Licença</a>
          <a href="/privacy.html">Privacidade</a>
          <a href="/terms.html">Termos de uso</a>
          <a href="https://github.com/LeonardoGranadier" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </footer>
      </main>
    </>
  );
}

export default App;
