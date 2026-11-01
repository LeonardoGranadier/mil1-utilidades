import { render, screen, within } from '@testing-library/react';
import { HomeShortcuts } from './HomeShortcuts';

describe('HomeShortcuts (ADR-083)', () => {
  it('renders nothing for a new visitor (no favorites, no history)', () => {
    const { container } = render(<HomeShortcuts favorites={[]} recent={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lists favorites as links to the tools', () => {
    render(<HomeShortcuts favorites={['pdf/comprimir', 'utilitarios/qr-code']} recent={[]} />);
    const group = screen.getByRole('group', { name: '⭐ Suas favoritas' });
    expect(within(group).getByRole('link', { name: /Comprimir PDF/ })).toHaveAttribute('href', '/ferramentas/pdf/comprimir');
    expect(within(group).getByRole('link', { name: /Gerador de QR Code/ })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: '🕒 Usadas recentemente' })).not.toBeInTheDocument();
  });

  it('does not repeat in "recent" a tool that is already a favorite', () => {
    render(<HomeShortcuts favorites={['pdf/comprimir']} recent={['pdf/comprimir', 'imagens/remover-fundo']} />);
    const recent = screen.getByRole('group', { name: '🕒 Usadas recentemente' });
    expect(within(recent).getAllByRole('link')).toHaveLength(1);
    expect(within(recent).getByRole('link', { name: /Remover fundo de imagem/ })).toBeInTheDocument();
  });

  it('shows only recent when there are no favorites', () => {
    render(<HomeShortcuts favorites={[]} recent={['imagens/ocr']} />);
    expect(screen.getByRole('group', { name: '🕒 Usadas recentemente' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: '⭐ Suas favoritas' })).not.toBeInTheDocument();
  });

  it('ignores ids of tools that no longer exist', () => {
    const { container } = render(<HomeShortcuts favorites={['pdf/nao-existe']} recent={['xyz/abc']} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('caps favorites at 8 and recent at 6', () => {
    const many = ['pdf/juntar', 'pdf/paginas', 'pdf/separar', 'pdf/imagem-para-pdf', 'pdf/pdf-para-imagem', 'pdf/comprimir', 'pdf/marca-dagua', 'pdf/numeracao', 'pdf/girar', 'pdf/proteger'];
    const recent = ['imagens/ocr', 'imagens/heic-para-imagem', 'imagens/redimensionar-imagem', 'imagens/girar-espelhar-imagem', 'imagens/cortar-imagem', 'imagens/marca-dagua-imagem', 'imagens/paleta-de-cores'];
    render(<HomeShortcuts favorites={many} recent={recent} />);
    expect(within(screen.getByRole('group', { name: '⭐ Suas favoritas' })).getAllByRole('link')).toHaveLength(8);
    expect(within(screen.getByRole('group', { name: '🕒 Usadas recentemente' })).getAllByRole('link')).toHaveLength(6);
  });
});
