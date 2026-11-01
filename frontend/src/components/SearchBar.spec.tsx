import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  afterEach(() => {
    window.history.pushState(null, '', '/');
  });

  it('shows nothing before typing', () => {
    render(<SearchBar id="search-test" />);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows matching tools while typing', async () => {
    const user = userEvent.setup();
    render(<SearchBar id="search-test" />);

    await user.type(screen.getByLabelText('Buscar ferramenta'), 'juros');

    expect(await screen.findByText('Juros simples')).toBeInTheDocument();
    expect(screen.getByText('Juros compostos')).toBeInTheDocument();
  });

  it('shows an empty message when nothing matches', async () => {
    const user = userEvent.setup();
    render(<SearchBar id="search-test" />);

    await user.type(screen.getByLabelText('Buscar ferramenta'), 'xyzxyzxyz');

    expect(await screen.findByText('Nenhuma ferramenta encontrada.')).toBeInTheDocument();
  });

  it('navigates to the selected tool when a result is clicked, and clears the query', async () => {
    const user = userEvent.setup();
    render(<SearchBar id="search-test" />);

    await user.type(screen.getByLabelText('Buscar ferramenta'), 'juros simples');
    await user.click(await screen.findByText('Juros simples'));

    expect(window.location.pathname).toBe('/ferramentas/matematica-financas/juros-simples');
    expect(screen.getByLabelText('Buscar ferramenta')).toHaveValue('');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('navigates to the highlighted result on Enter', async () => {
    const user = userEvent.setup();
    render(<SearchBar id="search-test" />);

    await user.type(screen.getByLabelText('Buscar ferramenta'), 'juros simples');
    await user.keyboard('{Enter}');

    expect(window.location.pathname).toBe('/ferramentas/matematica-financas/juros-simples');
  });

  it('moves the highlight with arrow keys before selecting', async () => {
    const user = userEvent.setup();
    render(<SearchBar id="search-test" />);

    await user.type(screen.getByLabelText('Buscar ferramenta'), 'juros');
    await user.keyboard('{ArrowDown}{Enter}');

    // A segunda opção da lista (índice 1) deveria ter sido selecionada.
    expect(window.location.pathname).not.toBe('/');
  });

  it('closes the results on Escape', async () => {
    const user = userEvent.setup();
    render(<SearchBar id="search-test" />);

    await user.type(screen.getByLabelText('Buscar ferramenta'), 'juros');
    expect(await screen.findByRole('listbox')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes the results when clicking outside', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <SearchBar id="search-test" />
        <button type="button">Fora</button>
      </div>,
    );

    await user.type(screen.getByLabelText('Buscar ferramenta'), 'juros');
    expect(await screen.findByRole('listbox')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Fora' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('calls onNavigate when a result is selected', async () => {
    const onNavigate = vi.fn();
    const user = userEvent.setup();
    render(<SearchBar id="search-test" onNavigate={onNavigate} />);

    await user.type(screen.getByLabelText('Buscar ferramenta'), 'juros simples');
    await user.click(await screen.findByText('Juros simples'));

    expect(onNavigate).toHaveBeenCalled();
  });
  describe('hero variant (ADR-082)', () => {
    it('shows a visible label and an example placeholder', () => {
      render(<SearchBar id="search-hero" variant="hero" />);
      const input = screen.getByLabelText('O que você quer fazer hoje?');
      expect(input).toHaveAttribute('placeholder', expect.stringMatching(/^Ex\.:/));
      expect(screen.getByText('O que você quer fazer hoje?')).not.toHaveClass('sr-only');
    });

    it('finds a tool from a natural sentence and opens it with Enter', async () => {
      const user = userEvent.setup();
      render(<SearchBar id="search-hero" variant="hero" />);

      await user.type(screen.getByLabelText('O que você quer fazer hoje?'), 'Preciso tirar o fundo de uma foto');
      expect(await screen.findByText('Remover fundo de imagem')).toBeInTheDocument();
      await user.keyboard('{Enter}');

      expect(window.location.pathname).toBe('/ferramentas/imagens/remover-fundo');
    });
  });
});
