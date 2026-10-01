import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PopularToolsSection } from './PopularToolsSection';

describe('PopularToolsSection', () => {
  it('renders a link for each curated popular tool, pointing at its real path', () => {
    render(<PopularToolsSection />);

    const link = screen.getByRole('link', { name: /Encurtar link/ });
    expect(link).toHaveAttribute('href', '/ferramentas/links/encurtar');

    expect(screen.getByRole('link', { name: /Comprimir PDF/ })).toHaveAttribute('href', '/ferramentas/pdf/comprimir');
    expect(screen.getByRole('link', { name: /Pomodoro/ })).toHaveAttribute('href', '/ferramentas/produtividade/pomodoro');
    expect(screen.getByRole('link', { name: /Remover fundo de imagem/ })).toHaveAttribute(
      'href',
      '/ferramentas/imagens/remover-fundo',
    );
  });

  it('calls onNavigate when a card is clicked (used to close the mobile menu)', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<PopularToolsSection onNavigate={onNavigate} />);

    await user.click(screen.getByRole('link', { name: /Encurtar link/ }));

    expect(onNavigate).toHaveBeenCalled();
  });
});
