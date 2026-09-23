import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { getHealth } from './services/health';

// Teste de integração da "cola" entre App.tsx e os componentes que ele
// conecta (favoritos, histórico, busca) — os testes isolados de cada
// componente (SearchBar.spec.tsx, FavoritesPanel.spec.tsx etc.) não
// garantem que o fio entre eles está ligado certo.
//
// SearchBar/FavoritesPanel/HistoryPanel aparecem 2x no DOM (instância do
// cabeçalho + instância do menu lateral, uma delas só escondida por CSS,
// ver ADR-038/039) — por isso `getAllBy*` + índice 0 (desktop) em vez de
// `getBy*` em vários pontos aqui.
vi.mock('./services/health', () => ({ getHealth: vi.fn() }));

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '';
    vi.mocked(getHealth).mockResolvedValue({ status: 'ok', timestamp: new Date().toISOString() });
  });

  it('records the initial tool in the history on load', async () => {
    const user = userEvent.setup();
    render(<App />);

    const [historyButton] = await screen.findAllByRole('button', { name: 'Histórico' });
    await user.click(historyButton);

    // Sem hash na URL, a primeira ferramenta da primeira categoria é a
    // ativa por padrão (ver parseHash em App.tsx) — deveria aparecer no
    // histórico assim que a página carrega, sem precisar navegar antes.
    const [dropdown] = document.querySelectorAll('.header-panel-dropdown');
    expect(within(dropdown as HTMLElement).getByRole('listitem')).toBeInTheDocument();
  });

  it('favoriting the active tool via the star makes it show up in the favorites panel', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Adicionar aos favoritos' }));
    expect(await screen.findByRole('button', { name: 'Remover dos favoritos' })).toBeInTheDocument();

    const [favoritesButton] = screen.getAllByRole('button', { name: 'Favoritos' });
    await user.click(favoritesButton);

    const [dropdown] = document.querySelectorAll('.header-panel-dropdown');
    expect(within(dropdown as HTMLElement).getByRole('listitem')).toBeInTheDocument();
  });

  it('navigating via the global search updates the active tool and the URL hash', async () => {
    const user = userEvent.setup();
    render(<App />);

    const [searchInput] = screen.getAllByLabelText('Buscar ferramenta');
    await user.type(searchInput, 'gerador de senha');
    await user.click(await screen.findByText('Gerador de senha'));

    expect(window.location.hash).toBe('#utilitarios/gerador-senha');
    // O título em destaque (h1) é o único `.tool-spotlight-title` — cada
    // formulário também tem seu próprio <h3> interno com o mesmo texto,
    // escondido visualmente por CSS (ver ADR-025), então não dá pra usar
    // getByRole('heading') aqui sem pegar os dois.
    const title = document.querySelector('.tool-spotlight-title');
    expect(title).toHaveTextContent('Gerador de senha');
  });
});
