import { useEffect, useState } from 'react';
import { DonateButton } from './components/DonateButton';
import { getHealth } from './services/health';
import { CATEGORIES } from './tools';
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

function App() {
  const [apiState, setApiState] = useState<ApiState>({ phase: 'loading' });
  const [active, setActive] = useState<ActiveTool>(parseHash);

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

      {/* Cabeçalho compacto (logo + status + GitHub), estilo SaaS — não é
          mais o hero grande e centralizado de antes. "Sobre nós" e o
          seletor de idioma do mockup ficaram de fora: não existe página
          "Sobre" nem troca de idioma implementada, um link que não faz
          nada ao clicar seria pior do que não ter o link. */}
      <header className="site-header">
        <div className="site-header-inner">
          <div className="site-brand">
            <img className="site-logo" src="/logo-mark.png" alt="" width={30} height={30} aria-hidden="true" />
            <span className="site-title">Mil1 Utilidades</span>
          </div>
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

      {/* Duas barras full-bleed (largura inteira da tela — ver App.css),
          ambas sempre visíveis: categoria (nível 1, texto simples com
          sublinhado na ativa) e ferramentas da categoria escolhida
          (nível 2, ícone + texto, atualiza ao clicar numa categoria —
          sem menu suspenso, sem depender de hover). */}
      <nav className="category-nav" aria-label="Categorias de ferramentas">
        <div className="nav-inner">
          {CATEGORIES.map((category) => (
            <a
              key={category.id}
              href={`#${category.id}/${category.tools[0].id}`}
              className={category.id === activeCategory.id ? 'active' : undefined}
              aria-current={category.id === activeCategory.id ? 'true' : undefined}
            >
              {category.label}
            </a>
          ))}
        </div>
      </nav>

      <nav className="tool-subnav" aria-label={`Ferramentas de ${activeCategory.label}`}>
        <div className="nav-inner">
          {activeCategory.tools.map((tool) => (
            <a
              key={tool.id}
              href={`#${activeCategory.id}/${tool.id}`}
              className={tool.id === activeTool.id ? 'active' : undefined}
              aria-current={tool.id === activeTool.id ? 'true' : undefined}
            >
              <span aria-hidden="true">{tool.icon}</span> {tool.label}
            </a>
          ))}
        </div>
      </nav>

      <main className="page">
        <section className="tool-spotlight" key={activeTool.id}>
          <div className="tool-spotlight-icon" aria-hidden="true">
            {activeTool.icon}
          </div>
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
