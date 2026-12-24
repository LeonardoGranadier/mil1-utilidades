import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CATEGORIES } from '../tools';
import { HIGHLIGHT_IDS } from '../utils/highlightIds';
import { AllToolsDirectory } from './AllToolsDirectory';

/** Card do catálogo: algumas ferramentas também aparecem nos Destaques. */
function catalogLink(name: RegExp): HTMLElement {
  return screen.getAllByRole('link', { name }).find((link) => link.classList.contains('all-tools-card'))!;
}

function mockScreen(isMobile: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: isMobile, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
}

describe('AllToolsDirectory', () => {
  it('renders the hero title', () => {
    render(<AllToolsDirectory />);
    expect(screen.getByRole('heading', { level: 1, name: 'Mil1 Utilidades' })).toBeInTheDocument();
  });

  it('shows the big "what do you want to do today?" search (ADR-082)', () => {
    render(<AllToolsDirectory />);
    expect(screen.getByRole('combobox', { name: 'O que você quer fazer hoje?' })).toBeInTheDocument();
  });

  it('shows personal shortcuts only when there are favorites/history (ADR-083)', () => {
    const { rerender } = render(<AllToolsDirectory />);
    expect(screen.queryByRole('region', { name: 'Seus atalhos' })).not.toBeInTheDocument();

    rerender(<AllToolsDirectory favorites={['pdf/comprimir']} recent={[]} />);
    expect(screen.getByRole('region', { name: 'Seus atalhos' })).toBeInTheDocument();
  });

  it('shows the video downloader as the featured tool, usable right on the home (ADR-072)', () => {
    render(<AllToolsDirectory />);
    expect(screen.getByRole('heading', { level: 2, name: /Baixe vídeos por link/ })).toBeInTheDocument();
    expect(screen.getByLabelText('Link do vídeo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver opções' })).toBeInTheDocument();
  });

  it('renders a heading for every category', () => {
    render(<AllToolsDirectory />);
    for (const category of CATEGORIES) {
      expect(screen.getByRole('heading', { level: 2, name: new RegExp(category.label) })).toBeInTheDocument();
    }
  });

  it('renders a link for every tool, pointing at its hash', () => {
    render(<AllToolsDirectory />);

    expect(catalogLink(/Encurtar link/)).toHaveAttribute('href', '/ferramentas/links/encurtar');
    expect(catalogLink(/Comprimir PDF/)).toHaveAttribute('href', '/ferramentas/pdf/comprimir');
    expect(catalogLink(/Pomodoro/)).toHaveAttribute('href', '/ferramentas/produtividade/pomodoro');
    expect(catalogLink(/Remover fundo de imagem/)).toHaveAttribute(
      'href',
      '/ferramentas/imagens/remover-fundo',
    );

    const totalTools = CATEGORIES.reduce((sum, category) => sum + category.tools.length, 0);
    expect(screen.getAllByRole('link')).toHaveLength(totalTools + HIGHLIGHT_IDS.length);
  });

  it('calls onNavigate when a card is clicked (used to close the mobile menu)', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<AllToolsDirectory onNavigate={onNavigate} />);

    await user.click(catalogLink(/Encurtar link/));

    expect(onNavigate).toHaveBeenCalled();
  });

  it('shows every highlight, each pointing at a real tool (ADR-097)', () => {
    render(<AllToolsDirectory />);
    const links = within(screen.getByRole('region', { name: 'Destaques' })).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(HIGHLIGHT_IDS.map((id) => `/ferramentas/${id}`));
  });

  describe('on a phone (ADR-097)', () => {
    beforeEach(() => mockScreen(true));
    afterEach(() => vi.unstubAllGlobals());

    it('starts collapsed, opens with a tap and remembers it after leaving the home', async () => {
      const user = userEvent.setup();
      const { unmount } = render(<AllToolsDirectory />);
      expect(screen.queryByRole('link', { name: /Separar PDF/ })).not.toBeInTheDocument();

      const pdf = CATEGORIES.find((category) => category.id === 'pdf')!;
      const toggle = screen.getByRole('button', { name: `PDF ${pdf.tools.length} ferramentas` });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await user.click(toggle);
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('link', { name: /Separar PDF/ })).toBeInTheDocument();

      unmount();
      render(<AllToolsDirectory />);
      expect(screen.getByRole('link', { name: /Separar PDF/ })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /^PDF/ }));
      expect(screen.queryByRole('link', { name: /Separar PDF/ })).not.toBeInTheDocument();
    });
  });
});
