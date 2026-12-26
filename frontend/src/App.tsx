import { Suspense, useEffect, useRef, useState } from 'react';
import { AccountMenu } from './components/AccountMenu';
import { AllToolsDirectory } from './components/AllToolsDirectory';
import { MatrixRain } from './components/MatrixRain';
import { UpdateNotice } from './components/UpdateNotice';
import { DonateButton } from './components/DonateButton';
import { FavoritesPanel } from './components/FavoritesPanel';
import { FavoriteToggleButton } from './components/FavoriteToggleButton';
import { HistoryPanel } from './components/HistoryPanel';
import { LanguageToggle } from './components/LanguageToggle';
import { NotFoundView } from './components/NotFoundView';
import { SearchBar } from './components/SearchBar';
import { SeasonGreeting, SeasonLights } from './components/SeasonDecor';
import { ToolAbout } from './components/ToolAbout';
import { ToolLink } from './components/ToolLink';
import { useLanguage } from './context/useLanguage';
import { useAuth } from './hooks/useAuth';
import { useFavorites } from './hooks/useFavorites';
import { useHistory } from './hooks/useHistory';
import { useServerFavorites } from './hooks/useServerFavorites';
import { useServerHistory } from './hooks/useServerHistory';
import { getHealth } from './services/health';
import { migrateLocalData } from './services/sync';
import { CATEGORIES, type Category, type Tool } from './tools';
import { getCategoryAccent, hexToRgba } from './utils/categoryAccents';
import { translateCategoryLabel } from './utils/i18n';
import { HOME_PATH, navigate, parseToolPath, toolPath } from './utils/routes';
import { currentSeason } from './utils/season';
import { translateToolLabel, translateToolSubtitle } from './utils/toolTranslations';
import './App.css';

// Hash especial que o backend usa pra sinalizar "acabou de logar" (ver
// AuthController#googleCallback, ADR-040) — não é uma categoria/ferramenta
// real, é independente do path (ADR-065): convive com qualquer caminho sem
// conflito, já que fragmento e path são partes separadas da URL.
const JUST_LOGGED_IN_HASH = '#__mil1_just_logged_in';

type ApiState = { phase: 'loading' } | { phase: 'ok' } | { phase: 'error' };
type ActiveTool = { categoryId: string; toolId: string; notFound: boolean };

/** `notFound` distingue "home" (`/`, `notFound: false`, cai no padrão de
 * propósito) de "path não vazio mas não bate com nenhuma categoria/
 * ferramenta real" (link quebrado, digitação errada, favorito de uma
 * ferramenta removida — `notFound: true`) — ver ADR-045/§106.1 (página
 * 404 com busca). */
function parseActive(): ActiveTool {
  const pathname = window.location.pathname;
  if (pathname === HOME_PATH) {
    return { categoryId: CATEGORIES[0].id, toolId: CATEGORIES[0].tools[0].id, notFound: false };
  }
  const parsed = parseToolPath(pathname);
  const category = parsed && CATEGORIES.find((c) => c.id === parsed.categoryId);
  const tool = category?.tools.find((t) => t.id === parsed?.toolId);
  if (category && tool) return { categoryId: category.id, toolId: tool.id, notFound: false };
  return { categoryId: CATEGORIES[0].id, toolId: CATEGORIES[0].tools[0].id, notFound: true };
}

/** "Home" é só a raiz do site (`/`, carga inicial ou clique na marca no
 * cabeçalho) — não é um estado próprio de navegação, já que qualquer
 * caminho de ferramenta reconhecido (mesmo o da primeira, `/ferramentas/
 * links/encurtar`) continua contando como "fui direto pra uma
 * ferramenta", não "home". Controla o diretório do catálogo (ADR-063)
 * aparecendo no lugar da ferramenta em destaque. */
function isHomePath(): boolean {
  return window.location.pathname === HOME_PATH;
}

/** Compat com links/favoritos salvos no formato hash antigo (`#categoria/
 * ferramenta`, ADR-025) — reescreve pra URL de caminho real equivalente
 * (ADR-065) antes do primeiro parse, assim quem tinha um link/favorito
 * salvo de antes continua caindo no lugar certo em vez de tomar 404. Só
 * age numa carga fresca na raiz (nunca pisa num path real já presente na
 * URL) e ignora de propósito o hash especial de pós-login, tratado à
 * parte. `replaceState` (não `pushState`): é uma correção silenciosa de
 * endereço, não deveria virar uma entrada extra no histórico do navegador. */
function redirectLegacyHash(): void {
  if (window.location.pathname !== HOME_PATH) return;
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || window.location.hash === JUST_LOGGED_IN_HASH) return;
  const [categoryId, toolId] = raw.split('/');
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const tool = category?.tools.find((t) => t.id === toolId);
  if (!category || !tool) return;
  window.history.replaceState(null, '', toolPath(category.id, tool.id));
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

/** Muitos grupos ou uma lista comprida ganham mais colunas, para o menu caber
 * à vista num notebook (App.css). */
function dropdownLayout(category: Category) {
  if (category.groups) return category.groups.length > 4 ? 'category-dropdown-packed' : 'category-dropdown-columns';
  return category.tools.length > 10 ? 'category-dropdown-split' : 'category-dropdown-columns';
}

/** O menu suspenso abre centralizado na categoria; nas primeiras/últimas
 * categorias isso o fazia sair pela borda da tela. Ao montar, mede a posição
 * real e empurra pra dentro (variável CSS usada no transform, App.css). O topo
 * medido limita a altura, para o menu nunca passar do fim da tela. */
function keepDropdownOnScreen(element: HTMLDivElement | null) {
  if (!element) return;
  element.style.setProperty('--dropdown-shift', '0px');
  const rect = element.getBoundingClientRect();
  const margin = 12;
  let shift = 0;
  if (rect.left < margin) shift = margin - rect.left;
  else if (rect.right > window.innerWidth - margin) shift = window.innerWidth - margin - rect.right;
  element.style.setProperty('--dropdown-shift', `${shift}px`);
  element.style.setProperty('--dropdown-top', `${Math.round(rect.top)}px`);
}

function App() {
  // Tema de fim de ano (ADR-100): decidido uma vez, ao abrir a página.
  const [season] = useState(() => currentSeason());
  const [apiState, setApiState] = useState<ApiState>({ phase: 'loading' });
  const [active, setActive] = useState<ActiveTool>(() => {
    redirectLegacyHash();
    return parseActive();
  });
  const [isHomeView, setIsHomeView] = useState<boolean>(isHomePath);
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedCategoryId, setMobileExpandedCategoryId] = useState<string | null>(null);
  const localFavorites = useFavorites();
  const localHistory = useHistory();
  const { language, setLanguage, t } = useLanguage();
  const auth = useAuth();
  const isLoggedIn = !!auth.user;
  const serverFavorites = useServerFavorites(isLoggedIn);
  const serverHistory = useServerHistory(isLoggedIn);
  const { refetch: refetchServerFavorites } = serverFavorites;
  const { refetch: refetchServerHistory } = serverHistory;
  const migratedRef = useRef(false);

  // Favoritos/histórico sincronizados por conta quando logado (ADR-040);
  // senão, a versão local de sempre (localStorage, ADR-039) — sem conta
  // nenhuma mudança de comportamento.
  const favorites = isLoggedIn ? serverFavorites.favorites : localFavorites.favorites;
  const toggleFavorite = isLoggedIn ? serverFavorites.toggle : localFavorites.toggle;
  const isFavorite = (id: string) => favorites.includes(id);
  const history = isLoggedIn ? serverHistory.history : localHistory.history;
  const recordVisit = isLoggedIn ? serverHistory.record : localHistory.record;
  const clearHistory = isLoggedIn ? serverHistory.clear : localHistory.clear;

  // Migração pro primeiro login (ADR-040): só roda quando o hash especial
  // do redirecionamento do Google está presente — não numa mudança de
  // estado genérica, que rodaria de novo (inutilmente) toda vez que uma
  // sessão já existente recarrega a página.
  useEffect(() => {
    if (migratedRef.current) return;
    if (window.location.hash !== JUST_LOGGED_IN_HASH) return;
    if (auth.loading || !auth.user) return;

    migratedRef.current = true;
    migrateLocalData(localFavorites.favorites, localHistory.history)
      .then(() => {
        refetchServerFavorites();
        refetchServerHistory();
      })
      .finally(() => {
        navigate(HOME_PATH);
      });
  }, [auth.loading, auth.user, localFavorites.favorites, localHistory.history, refetchServerFavorites, refetchServerHistory]);

  useEffect(() => {
    getHealth()
      .then(() => setApiState({ phase: 'ok' }))
      .catch(() => setApiState({ phase: 'error' }));
  }, []);

  useEffect(() => {
    function onPopState() {
      setActive(parseActive());
      setIsHomeView(isHomePath());
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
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
  // ativa muda, inclusive na carga inicial da página. Não registra em cima
  // de um hash não encontrado (ADR-045) — a ferramenta padrão usada como
  // fallback nunca chegou a ser mostrada de verdade, registrar a visita
  // criaria uma entrada fantasma no histórico do usuário.
  //
  // Também não registra na home (ADR-083): desde o ADR-063 a home é o
  // catálogo e não mostra ferramenta nenhuma, mas `activeId` cai na
  // ferramenta padrão (Encurtar link) — toda visita à home criava um
  // "Encurtar link" fantasma no histórico.
  useEffect(() => {
    if (active.notFound || isHomeView) return;
    recordVisit(activeId);
  }, [activeId, active.notFound, isHomeView, recordVisit]);
  const ActiveComponent = activeTool.Component;

  return (
    <>
      {/* Fundo "chuva digital" (ADR-072) — substitui o fundo cósmico de
          estrelas e os mascotes-estrela das laterais. */}
      <MatrixRain season={season} />

      {/* Barra única no topo (logo + categorias + status/GitHub), estilo
          referência enviada pelo usuário (zendocs): uma só faixa, sem
          separação visual entre marca e navegação. "Sobre nós" do mockup
          ficou de fora: não existe página "Sobre", um link que não faz
          nada ao clicar seria pior do que não ter o link. O seletor de
          idioma (PT/EN, ADR-064) foi implementado — ver `LanguageToggle`
          abaixo. */}
      <header className="site-header">
        <div className="site-header-inner">
          <div className="site-brand">
            {/* Só aparece em telas estreitas (ver App.css) — abre o menu
                lateral abaixo, que substitui a navegação em linha (que
                quebrava em 2+ linhas mal ajustadas com 5 categorias). */}
            <button
              type="button"
              className="mobile-menu-button"
              aria-label={t.header.openMenu}
              aria-haspopup="true"
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setMobileMenuOpen(true);
                setMobileExpandedCategoryId(activeCategory.id);
              }}
            >
              ☰
            </button>
            {/* Link pra "home" (`/`) — único jeito de voltar a ver o
                diretório do catálogo inteiro (ADR-063) depois de navegar pra
                qualquer ferramenta, já que ele só aparece nesse estado. */}
            <ToolLink to={HOME_PATH} className="site-brand-link" aria-label={t.header.homeLink}>
              <img className="site-logo" src="/logo-mark.png" alt="" width={30} height={30} aria-hidden="true" />
              <span className="site-title">Mil1 Utilidades</span>
            </ToolLink>
          </div>

          {/* Categoria com 1 ferramenta só navega direto (link normal); com
              mais de uma, o clique abre/fecha um menu suspenso abaixo,
              organizado em colunas quando a categoria define grupos (hoje
              só PDF) — estilo iLovePDF, mas com nossas cores. Fecha ao
              clicar fora, apertar Esc, ou escolher uma ferramenta. */}
          <nav className="category-nav" aria-label={t.header.categoriesNav} ref={navRef}>
            {CATEGORIES.map((category) => {
              const hasMenu = category.tools.length > 1;
              const isOpen = openCategoryId === category.id;
              const isActiveCategory = !active.notFound && category.id === activeCategory.id;
              const categoryLabel = translateCategoryLabel(language, category.id, category.label);

              if (!hasMenu) {
                return (
                  <ToolLink
                    key={category.id}
                    to={toolPath(category.id, category.tools[0].id)}
                    className={isActiveCategory ? 'active' : undefined}
                    aria-current={isActiveCategory ? 'true' : undefined}
                  >
                    {categoryLabel}
                  </ToolLink>
                );
              }

              const accent = getCategoryAccent(category.id);
              return (
                <div key={category.id} className="category-nav-item">
                  <button
                    type="button"
                    className={isActiveCategory ? 'active' : undefined}
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    onClick={() => setOpenCategoryId(isOpen ? null : category.id)}
                  >
                    {categoryLabel}
                    <span className={`category-nav-chevron${isOpen ? ' open' : ''}`} aria-hidden="true">
                      ▾
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      className="category-dropdown"
                      role="menu"
                      ref={keepDropdownOnScreen}
                      style={{
                        borderColor: hexToRgba(accent, 0.4),
                        boxShadow: `0 0 0 1px ${hexToRgba(accent, 0.1)} inset, 0 16px 32px rgba(0, 0, 0, 0.5), 0 0 24px ${hexToRgba(accent, 0.15)}`,
                      }}
                    >
                      <div className={dropdownLayout(category)}>
                        {categoryColumns(category).map((column, index) => (
                          <div className="category-dropdown-column" key={column.label ?? index}>
                            {column.label && (
                              <div className="category-dropdown-label" style={{ color: accent }}>
                                {column.label}
                              </div>
                            )}
                            {column.tools.map((tool) => {
                              const isActiveTool = isActiveCategory && tool.id === activeTool.id;
                              return (
                                <ToolLink
                                  key={tool.id}
                                  to={toolPath(category.id, tool.id)}
                                  role="menuitem"
                                  className={isActiveTool ? 'active' : undefined}
                                  style={
                                    isActiveTool
                                      ? { background: hexToRgba(accent, 0.22), boxShadow: `0 4px 14px ${hexToRgba(accent, 0.35)}` }
                                      : undefined
                                  }
                                  onNavigate={() => setOpenCategoryId(null)}
                                >
                                  <span aria-hidden="true">{tool.icon}</span> {translateToolLabel(language, category.id, tool.id, tool.label)}
                                </ToolLink>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Busca global (ADR-038) — some abaixo de 960px (ver SearchBar.css),
              onde a instância dentro do menu lateral (abaixo) assume. */}
          <div className="global-search-desktop">
            <SearchBar id="global-search-desktop" />
          </div>

          <div className="site-header-right">
            {/* Favoritos/Histórico (ADR-039) — some abaixo de 960px junto com
                a busca desktop; ambos também vivem dentro do menu lateral. */}
            <div className="header-panels-desktop">
              <FavoritesPanel favorites={favorites} onToggle={toggleFavorite} />
              <HistoryPanel history={history} onClear={clearHistory} />
              <AccountMenu
                user={auth.user}
                loading={auth.loading}
                loginUrl={auth.loginUrl}
                onLogout={auth.logout}
                onDeleteAccount={auth.deleteAccount}
              />
            </div>
            <LanguageToggle language={language} onChange={setLanguage} />
            <span className={`api-status api-status--${apiState.phase}`}>
              <span className="api-status-dot" aria-hidden="true" />
              <span className="api-status-text">
                {apiState.phase === 'loading' && t.header.apiLoading}
                {apiState.phase === 'ok' && t.header.apiOk}
                {apiState.phase === 'error' && t.header.apiError}
              </span>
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
        {season && <SeasonLights season={season} />}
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
      <nav className={`mobile-menu${mobileMenuOpen ? ' open' : ''}`} aria-label={t.header.mobileCategoriesNav}>
        <div className="mobile-menu-header">
          <span className="site-title">Mil1 Utilidades</span>
          <button type="button" className="mobile-menu-close" aria-label={t.header.closeMenu} onClick={() => setMobileMenuOpen(false)}>
            ✕
          </button>
        </div>
        <div className="mobile-menu-search">
          <SearchBar id="global-search-mobile" onNavigate={() => setMobileMenuOpen(false)} />
        </div>
        <div className="mobile-menu-panels">
          <FavoritesPanel favorites={favorites} onToggle={toggleFavorite} onNavigate={() => setMobileMenuOpen(false)} />
          <HistoryPanel history={history} onClear={clearHistory} onNavigate={() => setMobileMenuOpen(false)} />
          <AccountMenu
            user={auth.user}
            loading={auth.loading}
            loginUrl={auth.loginUrl}
            onLogout={auth.logout}
            onDeleteAccount={auth.deleteAccount}
          />
          <LanguageToggle language={language} onChange={setLanguage} />
        </div>
        <div className="mobile-menu-body">
          {CATEGORIES.map((category) => {
            const hasMenu = category.tools.length > 1;
            const isActiveCategory = !active.notFound && category.id === activeCategory.id;
            const categoryLabel = translateCategoryLabel(language, category.id, category.label);

            if (!hasMenu) {
              return (
                <ToolLink
                  key={category.id}
                  className={`mobile-menu-category${isActiveCategory ? ' active' : ''}`}
                  to={toolPath(category.id, category.tools[0].id)}
                  onNavigate={() => setMobileMenuOpen(false)}
                >
                  <span aria-hidden="true">{category.icon}</span> {categoryLabel}
                </ToolLink>
              );
            }

            const isExpanded = mobileExpandedCategoryId === category.id;
            const accent = getCategoryAccent(category.id);
            return (
              <div key={category.id}>
                <button
                  type="button"
                  className={`mobile-menu-category${isActiveCategory ? ' active' : ''}`}
                  aria-expanded={isExpanded}
                  onClick={() => setMobileExpandedCategoryId(isExpanded ? null : category.id)}
                  style={isActiveCategory ? { background: hexToRgba(accent, 0.28) } : undefined}
                >
                  <span aria-hidden="true">{category.icon}</span> {categoryLabel}
                  <span className={`category-nav-chevron${isExpanded ? ' open' : ''}`} aria-hidden="true">
                    ▾
                  </span>
                </button>

                {isExpanded && (
                  <div className="mobile-menu-tools">
                    {categoryColumns(category).map((column, index) => (
                      <div key={column.label ?? index}>
                        {column.label && (
                          <div className="category-dropdown-label" style={{ color: accent }}>
                            {column.label}
                          </div>
                        )}
                        {column.tools.map((tool) => {
                          const isActiveTool = isActiveCategory && tool.id === activeTool.id;
                          return (
                            <ToolLink
                              key={tool.id}
                              to={toolPath(category.id, tool.id)}
                              className={isActiveTool ? 'active' : undefined}
                              style={isActiveTool ? { background: hexToRgba(accent, 0.28) } : undefined}
                              onNavigate={() => setMobileMenuOpen(false)}
                            >
                              <span aria-hidden="true">{tool.icon}</span> {translateToolLabel(language, category.id, tool.id, tool.label)}
                            </ToolLink>
                          );
                        })}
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
        {season && isHomeView && <SeasonGreeting season={season} />}
        {/* Home (hash vazio) agora é um diretório com o catálogo inteiro
            agrupado por categoria (ADR-063) — substitui a dupla antiga
            "Ferramentas populares" + ferramenta padrão aberta por baixo
            (ADR-044/§107.2). Hash não reconhecido (link quebrado,
            digitação errada) mostra um 404 de verdade em vez de
            silenciosamente fingir que a ferramenta padrão era a intenção
            (ADR-045, §106.1). */}
        {isHomeView ? (
          <AllToolsDirectory
            onNavigate={() => setMobileMenuOpen(false)}
            favorites={favorites}
            recent={history.map((entry) => entry.id)}
          />
        ) : active.notFound ? (
          <NotFoundView />
        ) : (
          /* Título grande em destaque (estilo referência) em vez do ícone +
             legenda pequenos de antes — o nome da ferramenta some do card
             interno (escondido por CSS, ver .tool-spotlight section > h3
             em App.css) pra não duplicar o mesmo texto duas vezes. */
          <>
            <section className="tool-spotlight" key={activeTool.id}>
              <div className="tool-spotlight-icon" aria-hidden="true">
                {activeTool.icon}
              </div>
              <h1 className="tool-spotlight-title">
                {translateToolLabel(language, activeCategory.id, activeTool.id, activeTool.label)}
                <FavoriteToggleButton isFavorite={isFavorite(activeId)} onToggle={() => toggleFavorite(activeId)} />
              </h1>
              <p className="tool-spotlight-subtitle">{translateToolSubtitle(language, activeCategory.id, activeTool.id, activeTool.subtitle)}</p>
              {/* Só o Gerador de Pessoas é carregado sob demanda (ver tools.ts,
                  ADR-031) — as outras 29 ferramentas renderizam na hora, sem
                  nenhum estado de carregamento visível. */}
              <Suspense fallback={<p className="tool-loading">{t.loading}</p>}>
                <ActiveComponent />
              </Suspense>
            </section>
            {/* Texto explicativo pra SEO (ADR-075) — só em PT, mesmo idioma
                das URLs/canonical; fora de .tool-spotlight pra não herdar o
                estilo de card de `.tool-spotlight > section`. */}
            {language === 'pt' && <ToolAbout key={activeId} categoryId={activeCategory.id} toolId={activeTool.id} label={activeTool.label} />}
          </>
        )}

        <footer className="page-footer">
          <div className="page-footer-links">
            <a href="/license.html">{t.footer.license}</a>
            <a href="/privacy.html">{t.footer.privacy}</a>
            <a href="/terms.html">{t.footer.terms}</a>
            <a href="https://github.com/LeonardoGranadier" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
          <DonateButton />
        </footer>
      </main>
      <UpdateNotice />
    </>
  );
}

export default App;
