import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CATEGORIES } from '../tools';
import { AllToolsDirectory } from './AllToolsDirectory';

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
    expect(screen.getByRole('heading', { level: 2, name: /Baixe vídeos de qualquer site/ })).toBeInTheDocument();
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

    expect(screen.getByRole('link', { name: /Encurtar link/ })).toHaveAttribute('href', '/ferramentas/links/encurtar');
    expect(screen.getByRole('link', { name: /Comprimir PDF/ })).toHaveAttribute('href', '/ferramentas/pdf/comprimir');
    expect(screen.getByRole('link', { name: /Pomodoro/ })).toHaveAttribute('href', '/ferramentas/produtividade/pomodoro');
    expect(screen.getByRole('link', { name: /Remover fundo de imagem/ })).toHaveAttribute(
      'href',
      '/ferramentas/imagens/remover-fundo',
    );

    const totalTools = CATEGORIES.reduce((sum, category) => sum + category.tools.length, 0);
    expect(screen.getAllByRole('link')).toHaveLength(totalTools);
  });

  it('calls onNavigate when a card is clicked (used to close the mobile menu)', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<AllToolsDirectory onNavigate={onNavigate} />);

    await user.click(screen.getByRole('link', { name: /Encurtar link/ }));

    expect(onNavigate).toHaveBeenCalled();
  });
});
