import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { LanguageProvider } from './context/LanguageProvider';
import { getHealth } from './services/health';
import * as authService from './services/auth';
import * as syncService from './services/sync';

// `main.tsx` sempre envolve `<App />` num `<LanguageProvider>` de verdade
// (ADR-067) — sem isso aqui, `useLanguage()` cairia no valor padrão (PT,
// `setLanguage` um no-op), e o teste do toggle de idioma passaria mesmo
// que o toggle estivesse quebrado de verdade.
function renderApp() {
  return render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  );
}

// Teste de integração da "cola" entre App.tsx e os componentes que ele
// conecta (favoritos, histórico, busca, conta) — os testes isolados de
// cada componente (SearchBar.spec.tsx, FavoritesPanel.spec.tsx,
// AccountMenu.spec.tsx etc.) não garantem que o fio entre eles está
// ligado certo.
//
// SearchBar/FavoritesPanel/HistoryPanel/AccountMenu aparecem 2x no DOM
// (instância do cabeçalho + instância do menu lateral, uma delas só
// escondida por CSS, ver ADR-038/039/040) — por isso `getAllBy*` + índice
// 0 (desktop) em vez de `getBy*` em vários pontos aqui.
vi.mock('./services/health', () => ({ getHealth: vi.fn() }));
vi.mock('./services/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./services/auth')>();
  return { ...actual, getCurrentUser: vi.fn(), logout: vi.fn(), deleteAccount: vi.fn() };
});
vi.mock('./services/sync', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./services/sync')>();
  return {
    ...actual,
    getServerFavorites: vi.fn(),
    addServerFavorite: vi.fn(),
    removeServerFavorite: vi.fn(),
    getServerHistory: vi.fn(),
    recordServerVisit: vi.fn(),
    clearServerHistory: vi.fn(),
    migrateLocalData: vi.fn(),
  };
});

const FAKE_USER = { id: 1, name: 'Ana Silva', email: 'ana@example.com', avatarUrl: null };

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState(null, '', '/');
    vi.mocked(getHealth).mockResolvedValue({ status: 'ok', timestamp: new Date().toISOString() });
    // Deslogado por padrão — a maioria dos testes exercita o caminho
    // anônimo (localStorage, ADR-039), que continua sendo o comportamento
    // padrão do site mesmo depois do login opcional (ADR-040).
    vi.mocked(authService.getCurrentUser).mockResolvedValue(null);
  });

  afterEach(() => {
    vi.mocked(authService.getCurrentUser).mockReset();
    vi.mocked(authService.logout).mockReset();
    vi.mocked(authService.deleteAccount).mockReset();
    vi.mocked(syncService.getServerFavorites).mockReset();
    vi.mocked(syncService.getServerHistory).mockReset();
    vi.mocked(syncService.migrateLocalData).mockReset();
  });

  it('records the initial tool in the history on load (deep link)', async () => {
    window.history.pushState(null, '', '/ferramentas/pdf/comprimir');
    const user = userEvent.setup();
    renderApp();

    await screen.findByText('Comprimir PDF', { selector: '.tool-spotlight-title' });
    const [historyButton] = await screen.findAllByRole('button', { name: 'Histórico' });
    await user.click(historyButton);

    const [dropdown] = document.querySelectorAll('.header-panel-dropdown');
    expect(within(dropdown as HTMLElement).getByRole('link', { name: /Comprimir PDF/ })).toBeInTheDocument();
  });

  it('does not record a phantom "Encurtar link" visit when opening the home (ADR-083)', async () => {
    // A home é o catálogo (ADR-063) e não mostra ferramenta nenhuma — mas
    // a ferramenta "ativa" cai na padrão (Encurtar link), que era gravada
    // no histórico a cada visita à home.
    const user = userEvent.setup();
    renderApp();

    const [historyButton] = await screen.findAllByRole('button', { name: 'Histórico' });
    await user.click(historyButton);

    const [dropdown] = document.querySelectorAll('.header-panel-dropdown');
    expect(within(dropdown as HTMLElement).getByText(/Nenhuma ferramenta visitada/)).toBeInTheDocument();
    expect(localStorage.getItem('mil1:history') ?? '[]').not.toContain('links/encurtar');
  });

  it('opens the right tool directly from a real path on first load (deep link)', async () => {
    window.history.pushState(null, '', '/ferramentas/pdf/comprimir');
    renderApp();

    const title = await screen.findByText('Comprimir PDF', { selector: '.tool-spotlight-title' });
    expect(title).toBeInTheDocument();
  });

  it('redirects an old hash-format link (#categoria/ferramenta, pre-ADR-065) to its real path equivalent', async () => {
    window.history.pushState(null, '', '/');
    window.location.hash = '#pdf/comprimir';
    renderApp();

    await screen.findByText('Comprimir PDF', { selector: '.tool-spotlight-title' });
    expect(window.location.pathname).toBe('/ferramentas/pdf/comprimir');
  });

  it('shows a 404 view for a path that does not match any real category/tool, instead of silently defaulting', async () => {
    window.history.pushState(null, '', '/ferramentas/categoria-inexistente/ferramenta-fake');
    renderApp();

    expect(await screen.findByText('Não encontramos essa ferramenta.')).toBeInTheDocument();
    // Não é a ferramenta padrão silenciosamente mostrada como se fosse a
    // intenção (ADR-045) — o form de "Encurtar link" não deveria aparecer.
    expect(screen.queryByPlaceholderText('https://exemplo.com/pagina-com-url-longa')).not.toBeInTheDocument();
  });

  it('does not record a phantom history entry for a not-found path', async () => {
    window.history.pushState(null, '', '/ferramentas/categoria-inexistente/ferramenta-fake');
    const user = userEvent.setup();
    renderApp();

    await screen.findByText('Não encontramos essa ferramenta.');
    const [historyButton] = await screen.findAllByRole('button', { name: 'Histórico' });
    await user.click(historyButton);

    const [dropdown] = document.querySelectorAll('.header-panel-dropdown');
    expect(within(dropdown as HTMLElement).getByText(/Nenhuma ferramenta visitada/)).toBeInTheDocument();
  });

  it('favoriting the active tool via the star makes it show up in the favorites panel', async () => {
    // A home ("/") virou o diretório com o catálogo inteiro (ADR-063) e
    // não abre mais nenhuma ferramenta específica por baixo — o botão de
    // favoritar só existe dentro do spotlight de uma ferramenta de
    // verdade, então precisa navegar pra uma antes de testar o toggle.
    window.history.pushState(null, '', '/ferramentas/links/encurtar');
    const user = userEvent.setup();
    renderApp();

    await user.click(await screen.findByRole('button', { name: 'Adicionar aos favoritos' }));
    expect(await screen.findByRole('button', { name: 'Remover dos favoritos' })).toBeInTheDocument();

    const [favoritesButton] = screen.getAllByRole('button', { name: 'Favoritos' });
    await user.click(favoritesButton);

    const [dropdown] = document.querySelectorAll('.header-panel-dropdown');
    expect(within(dropdown as HTMLElement).getByRole('listitem')).toBeInTheDocument();
  });

  it('switching the language toggle translates chrome, category names, and tool names/subtitles', async () => {
    window.history.pushState(null, '', '/ferramentas/pdf/comprimir');
    const user = userEvent.setup();
    const { unmount } = renderApp();

    // Chrome fixo (ADR-064): nomes de categoria no menu (categoria com mais
    // de uma ferramenta vira botão de menu suspenso, não link — ver
    // `App.tsx` `hasMenu`). Nome/subtítulo da ferramenta ativa (ADR-067) —
    // o conteúdo de *dentro* do formulário da ferramenta continua só em PT,
    // tradução ainda não feita (ver ADR-067, "Fora de escopo").
    expect(screen.getAllByRole('button', { name: 'Imagens' }).length).toBeGreaterThan(0);
    expect(document.querySelector('.tool-spotlight-title')).toHaveTextContent('Comprimir PDF');

    const [enButton] = screen.getAllByRole('button', { name: 'EN' });
    await user.click(enButton);

    expect(screen.getAllByRole('button', { name: 'Images' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: 'Favorites' }).length).toBeGreaterThan(0);
    expect(document.querySelector('.tool-spotlight-title')).toHaveTextContent('Compress PDF');
    expect(document.querySelector('.tool-spotlight-subtitle')).toHaveTextContent('Reduce the PDF file size.');
    expect(screen.getByRole('link', { name: 'Terms of use' })).toHaveAttribute('href', '/terms.html');
    expect(screen.getByRole('button', { name: '☕ Support the project' })).toBeInTheDocument();
    expect(localStorage.getItem('mil1:language')).toBe('en');
    unmount();

    // A escolha sobrevive a um novo mount (mesma aba recarregada) — lida
    // de volta do localStorage, não de um estado em memória que se perderia.
    renderApp();
    expect(screen.getAllByRole('button', { name: 'Images' }).length).toBeGreaterThan(0);
  });

  it('navigating via the global search updates the active tool and the URL path', async () => {
    const user = userEvent.setup();
    renderApp();

    const [searchInput] = screen.getAllByLabelText('Buscar ferramenta');
    await user.type(searchInput, 'gerador de senha');
    // O diretório da home (ADR-063) também lista "Gerador de senha" (lista
    // o catálogo inteiro) — filtra pelo resultado dentro do dropdown de
    // busca especificamente, não qualquer ocorrência do texto na página.
    const matches = await screen.findAllByText('Gerador de senha');
    const resultLink = matches.find((el) => el.closest('.global-search-results'));
    if (!resultLink) throw new Error('Resultado da busca não encontrado no dropdown.');
    await user.click(resultLink);

    expect(window.location.pathname).toBe('/ferramentas/utilitarios/gerador-senha');
    // O título em destaque (h1) é o único `.tool-spotlight-title` — cada
    // formulário também tem seu próprio <h3> interno com o mesmo texto,
    // escondido visualmente por CSS (ver ADR-025), então não dá pra usar
    // getByRole('heading') aqui sem pegar os dois.
    const title = document.querySelector('.tool-spotlight-title');
    expect(title).toHaveTextContent('Gerador de senha');
  });

  it('shows a login link when nobody is logged in', async () => {
    renderApp();

    const [loginLink] = await screen.findAllByRole('link', { name: 'Entrar com Google' });
    expect(loginLink).toHaveAttribute('href', expect.stringContaining('/auth/google'));
  });

  it('shows the account menu (not the login link) once logged in', async () => {
    vi.mocked(authService.getCurrentUser).mockResolvedValue(FAKE_USER);
    vi.mocked(syncService.getServerFavorites).mockResolvedValue([]);
    vi.mocked(syncService.getServerHistory).mockResolvedValue([]);

    renderApp();

    expect(await screen.findAllByRole('button', { name: 'Conta de Ana Silva' })).not.toHaveLength(0);
    expect(screen.queryByRole('link', { name: 'Entrar com Google' })).not.toBeInTheDocument();
  });

  it('migrates local favorites/history into the account right after a Google login redirect', async () => {
    window.location.hash = '#__mil1_just_logged_in';
    vi.mocked(authService.getCurrentUser).mockResolvedValue(FAKE_USER);
    vi.mocked(syncService.getServerFavorites).mockResolvedValue([]);
    vi.mocked(syncService.getServerHistory).mockResolvedValue([]);
    vi.mocked(syncService.migrateLocalData).mockResolvedValue(undefined);

    // Já tinha favorito local antes de logar (ADR-039) — deveria ser
    // enviado pra conta automaticamente, sem perguntar (decisão do
    // usuário registrada na ADR-040).
    localStorage.setItem('mil1:favorites', JSON.stringify(['pdf/comprimir']));
    // E uma visita real anterior no histórico local — a migração precisa
    // levar o histórico junto, não só o favorito. (Antes do ADR-083 este
    // teste dependia da visita fantasma ao "Encurtar link" que a home
    // gravava sozinha — bug corrigido.)
    localStorage.setItem('mil1:history', JSON.stringify([{ id: 'imagens/ocr', visitedAt: 1_700_000_000_000 }]));

    renderApp();

    await waitFor(() =>
      expect(syncService.migrateLocalData).toHaveBeenCalledWith(['pdf/comprimir'], [expect.objectContaining({ id: 'imagens/ocr' })]),
    );
    // Depois de migrar, o hash especial não fica preso na URL.
    await waitFor(() => expect(window.location.hash).not.toBe('#__mil1_just_logged_in'));
  });

  it('logging in does not lose favorites already visible from localStorage before the switch to server data', async () => {
    // Antes do GET /auth/me resolver, a UI deveria continuar mostrando os
    // favoritos locais (não "piscar" pra vazio) — isLoggedIn só vira true
    // depois que o usuário é conhecido.
    vi.mocked(authService.getCurrentUser).mockResolvedValue(null);
    localStorage.setItem('mil1:favorites', JSON.stringify(['pdf/comprimir']));

    renderApp();

    const [favoritesButton] = await screen.findAllByRole('button', { name: 'Favoritos' });
    await userEvent.setup().click(favoritesButton);
    const [dropdown] = document.querySelectorAll('.header-panel-dropdown');
    expect(within(dropdown as HTMLElement).getByRole('listitem')).toBeInTheDocument();
  });
});
