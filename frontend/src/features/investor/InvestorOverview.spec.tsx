import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
import { InvestorOverview } from './InvestorOverview';

describe('InvestorOverview', () => {
  afterEach(() => {
    localStorage.clear();
  });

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

  it('shows the cards in English when the language is EN', () => {
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <InvestorOverview />
      </LanguageProvider>,
    );

    expect(screen.getByRole('link', { name: /B3 stock\/REIT quote/ })).toHaveAttribute(
      'href',
      '/ferramentas/investidor/cotacao-b3',
    );
    expect(screen.getByText('Compare price, change, and P/E of up to 5 B3 assets side by side.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Daily ranking — B3 stocks/ })).toBeInTheDocument();
    expect(screen.queryByText(/Cotação de ações e FIIs/)).not.toBeInTheDocument();
  });
});
