import { useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import { DownloadFromUrlForm } from '../features/video/DownloadFromUrlForm';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { CATEGORIES } from '../tools';
import { getCategoryAccent, hexToRgba } from '../utils/categoryAccents';
import { translateCategoryLabel } from '../utils/i18n';
import { toolPath } from '../utils/routes';
import { translateToolLabel, translateToolSubtitle } from '../utils/toolTranslations';
import { HomeHighlights } from './HomeHighlights';
import { HomeShortcuts } from './HomeShortcuts';
import { SearchBar } from './SearchBar';
import { ToolLink } from './ToolLink';
import './AllToolsDirectory.css';

interface AllToolsDirectoryProps {
  onNavigate?: () => void;
  /** Favoritos e histórico já resolvidos pelo App entre local e conta
   * (ADR-039/040) — alimentam os atalhos do alto da home (ADR-083). */
  favorites?: string[];
  recent?: string[];
}

// Categorias abertas no celular. Fica fora do componente para a pessoa que
// abre uma ferramenta e volta encontrar a home do jeito que deixou.
const rememberedOpenIds = new Set<string>();

/** Página inicial (hash vazio, ver App.tsx `isHomeView`) — substitui a
 * antiga dupla "Ferramentas populares" (curadoria de 9) + ferramenta
 * padrão aberta (ADR-063): agora lista o catálogo inteiro, agrupado por
 * categoria, como um diretório — pedido do usuário com uma referência
 * visual (123apps) de um site de ferramentas que mostra tudo de cara em
 * vez de abrir direto numa ferramenta específica. Mantém o visual "vidro
 * escuro com brilho neon" (ADR-053/055), só reaproveitado pro catálogo
 * inteiro em vez de uma curadoria pequena — cada categoria já tem sua cor
 * em `utils/categoryAccents.ts`, nenhuma decisão de cor nova aqui. */
export function AllToolsDirectory({ onNavigate, favorites = [], recent = [] }: AllToolsDirectoryProps) {
  const { language, t: translations } = useLanguage();
  const t = translations.home;
  // No celular as categorias começam recolhidas (ADR-097): com 102 cards em
  // uma coluna, a home tinha quase 14 telas de rolagem.
  const isCollapsible = useMediaQuery('(max-width: 720px)');
  const [openIds, setOpenIds] = useState<readonly string[]>(() => [...rememberedOpenIds]);

  function toggleCategory(id: string) {
    if (!rememberedOpenIds.delete(id)) rememberedOpenIds.add(id);
    setOpenIds([...rememberedOpenIds]);
  }

  return (
    <div className="all-tools-directory">
      <header className="all-tools-hero">
        <img className="all-tools-hero-logo" src="/logo-mark.webp" alt="" width={48} height={48} aria-hidden="true" />
        <h1>Mil1 Utilidades</h1>
        <p>{t.subtitle}</p>
      </header>

      {/* Busca grande (ADR-082): com 90 ferramentas, achar pelo que se quer
          fazer ("tirar o fundo de uma foto") é mais rápido que rolar o
          catálogo. Mesmo SearchBar do cabeçalho, variante grande; no celular
          é a única busca à vista (a do topo fica dentro do menu). */}
      <div className="home-search">
        <SearchBar id="home-search" variant="hero" onNavigate={onNavigate} />
      </div>

      {/* Atalhos pessoais (ADR-083) — só aparecem pra quem já favoritou ou
          visitou alguma ferramenta; o visitante novo vê a home de sempre. */}
      <HomeShortcuts favorites={favorites} recent={recent} onNavigate={onNavigate} />

      <HomeHighlights onNavigate={onNavigate} />

      {/* Ferramenta em destaque (ADR-072): o baixador de vídeo fica usável
          direto na home, antes do catálogo. Reaproveita o card de
          `.tool-spotlight` (App.css) pra herdar o mesmo estilo de formulário
          da página da ferramenta, sem duplicar CSS. O card dela continua no
          catálogo abaixo, em Áudio e vídeo. */}
      <section className="tool-spotlight home-featured-tool" aria-labelledby="home-featured-title">
        <h2 id="home-featured-title" className="tool-spotlight-title home-featured-title">
          <span aria-hidden="true">⬇️</span> {t.featuredTitle}
        </h2>
        <p className="tool-spotlight-subtitle">{t.featuredSubtitle}</p>
        <DownloadFromUrlForm />
      </section>

      {CATEGORIES.map((category) => {
        const accent = getCategoryAccent(category.id);
        const categoryLabel = translateCategoryLabel(language, category.id, category.label);
        const isOpen = !isCollapsible || openIds.includes(category.id);
        return (
          <section key={category.id} className="all-tools-category">
            {isCollapsible ? (
              <h2 className="all-tools-category-heading">
                <button
                  type="button"
                  className="all-tools-category-toggle"
                  aria-expanded={isOpen}
                  onClick={() => toggleCategory(category.id)}
                >
                  <span aria-hidden="true">{category.icon}</span> {categoryLabel}{' '}
                  <span className="all-tools-category-count">
                    <span aria-hidden="true">{category.tools.length}</span>
                    <span className="sr-only">{t.toolCount(category.tools.length)}</span>
                  </span>
                  <span className={`category-nav-chevron${isOpen ? ' open' : ''}`} aria-hidden="true">
                    ▾
                  </span>
                </button>
              </h2>
            ) : (
              <h2 className="all-tools-category-title" style={{ color: accent, borderColor: hexToRgba(accent, 0.4) }}>
                <span aria-hidden="true">{category.icon}</span> {categoryLabel}
              </h2>
            )}
            {isOpen && (
              <div className="all-tools-grid">
                {category.tools.map((tool) => (
                  <ToolLink
                    key={tool.id}
                    className="all-tools-card"
                    to={toolPath(category.id, tool.id)}
                    onNavigate={onNavigate}
                    style={{
                      borderColor: hexToRgba(accent, 0.45),
                      boxShadow: `0 0 0 1px ${hexToRgba(accent, 0.08)} inset, 0 4px 18px ${hexToRgba(accent, 0.18)}`,
                    }}
                  >
                    <span
                      className="all-tools-icon"
                      aria-hidden="true"
                      style={{ background: hexToRgba(accent, 0.16), borderColor: hexToRgba(accent, 0.5) }}
                    >
                      {tool.icon}
                    </span>
                    <span className="all-tools-text">
                      <span className="all-tools-label">{translateToolLabel(language, category.id, tool.id, tool.label)}</span>
                      <span className="all-tools-subtitle">{translateToolSubtitle(language, category.id, tool.id, tool.subtitle)}</span>
                    </span>
                  </ToolLink>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
