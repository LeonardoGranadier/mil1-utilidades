import { render, screen } from '@testing-library/react';
import { SeasonGreeting, SeasonLights } from './SeasonDecor';

describe('SeasonDecor', () => {
  it('deseja feliz Natal', () => {
    render(<SeasonGreeting season={{ id: 'natal', year: 2026 }} />);
    expect(screen.getByText(/Feliz Natal/)).toBeInTheDocument();
  });

  it('deseja feliz ano novo com o ano certo', () => {
    render(<SeasonGreeting season={{ id: 'ano-novo', year: 2027 }} />);
    expect(screen.getByText(/Feliz 2027/)).toBeInTheDocument();
  });

  it('esconde o pisca-pisca dos leitores de tela', () => {
    const { container } = render(<SeasonLights season={{ id: 'natal', year: 2026 }} />);
    expect(container.querySelector('.season-lights--natal')).toHaveAttribute('aria-hidden', 'true');
  });
});
