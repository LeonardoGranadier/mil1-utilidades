import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { getStockComparison } from '../../services/utilities';
import { StockComparisonForm } from './StockComparisonForm';

vi.mock('../../services/utilities', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/utilities')>();
  return { ...actual, getStockComparison: vi.fn() };
});

const getStockComparisonMock = vi.mocked(getStockComparison);

describe('StockComparisonForm', () => {
  afterEach(() => {
    getStockComparisonMock.mockReset();
  });

  it('compares the two default tickers and shows a table row for each', async () => {
    getStockComparisonMock.mockResolvedValue([
      {
        symbol: 'PETR4',
        name: 'Petroleo Brasileiro SA Pfd',
        currency: 'BRL',
        price: 48.28,
        changePercent: -1.99,
        dayLow: 47.92,
        dayHigh: 48.87,
        previousClose: 48.28,
        marketTime: 't',
        priceEarnings: 4.6655,
        earningsPerShare: 10.3482633,
        logoUrl: null,
      },
      {
        symbol: 'VALE3',
        name: 'Vale S.A.',
        currency: 'BRL',
        price: 70.44,
        changePercent: -0.31,
        dayLow: 1,
        dayHigh: 1,
        previousClose: 1,
        marketTime: 't',
        priceEarnings: 29.08,
        earningsPerShare: 2.43,
        logoUrl: null,
      },
    ]);
    const user = userEvent.setup();
    render(<StockComparisonForm />);

    await user.click(screen.getByRole('button', { name: 'Comparar' }));

    expect(await screen.findByText('PETR4')).toBeInTheDocument();
    expect(screen.getByText('VALE3')).toBeInTheDocument();
    expect(getStockComparisonMock).toHaveBeenCalledWith(['PETR4', 'VALE3']);
  });

  it('adds and removes ticker fields, capped between 2 and 5', async () => {
    const user = userEvent.setup();
    render(<StockComparisonForm />);

    await user.click(screen.getByRole('button', { name: '+ Adicionar ticker' }));
    expect(screen.getAllByPlaceholderText('Ex.: PETR4')).toHaveLength(3);

    await user.click(screen.getByRole('button', { name: 'Remover ticker 3' }));
    expect(screen.getAllByPlaceholderText('Ex.: PETR4')).toHaveLength(2);

    // Com só 2, não deve mais haver botão de remover (mínimo de 2).
    expect(screen.queryByRole('button', { name: 'Remover ticker 1' })).not.toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    getStockComparisonMock.mockRejectedValue(new Error('Escolha entre 2 e 5 tickers pra comparar.'));
    const user = userEvent.setup();
    render(<StockComparisonForm />);

    await user.click(screen.getByRole('button', { name: 'Comparar' }));

    expect(await screen.findByText('Escolha entre 2 e 5 tickers pra comparar.')).toBeInTheDocument();
  });
});

describe('StockComparisonForm in English', () => {
  afterEach(() => {
    getStockComparisonMock.mockReset();
    localStorage.clear();
  });

  it('shows the form and the result table in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    getStockComparisonMock.mockResolvedValue([{
      symbol: 'PETR4',
      name: 'Petroleo Brasileiro SA Pfd',
      currency: 'BRL',
      price: 1234.5,
      changePercent: -1.99,
      dayLow: 47.92,
      dayHigh: 48.87,
      previousClose: 48.28,
      marketTime: 't',
      priceEarnings: 4.6655,
      earningsPerShare: 10.3482633,
      logoUrl: null,
    }]);
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <StockComparisonForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'B3 stock/REIT comparator' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '+ Add ticker' }));
    expect(screen.getByRole('button', { name: 'Remove ticker 3' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Compare' }));

    expect(await screen.findByRole('columnheader', { name: 'Asset' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Price' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Change' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'P/E' })).toBeInTheDocument();
    expect(screen.getByText('R$1,234.50')).toBeInTheDocument();
  });
});
