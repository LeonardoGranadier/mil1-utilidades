import { render, screen } from '@testing-library/react';
import { InvestorOverview } from './InvestorOverview';

describe('InvestorOverview', () => {
  it('renders a card linking to each real investor tool', () => {
    render(<InvestorOverview />);

    expect(screen.getByRole('link', { name: /Cotação de ações e FIIs/ })).toHaveAttribute(
      'href',
      '/ferramentas/investidor/cotacao-b3',
    );
    expect(screen.getByRole('link', { name: /Comparador de ações e FIIs/ })).toHaveAttribute(
      'href',
      '/ferramentas/investidor/comparador-b3',
    );
    expect(screen.getByRole('link', { name: /Ranking do dia/ })).toHaveAttribute(
      'href',
      '/ferramentas/investidor/ranking-b3',
    );
  });
});
