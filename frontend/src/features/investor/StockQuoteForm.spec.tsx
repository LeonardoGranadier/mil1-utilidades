import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { getStockQuote } from '../../services/utilities';
import { StockQuoteForm } from './StockQuoteForm';

vi.mock('../../services/utilities', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/utilities')>();
  return { ...actual, getStockQuote: vi.fn() };
});

const getStockQuoteMock = vi.mocked(getStockQuote);

describe('StockQuoteForm', () => {
  afterEach(() => {
    getStockQuoteMock.mockReset();
  });

  it('looks up a stock and shows price, change and P/L', async () => {
    getStockQuoteMock.mockResolvedValue({
      symbol: 'PETR4',
      name: 'Petroleo Brasileiro SA Pfd',
      currency: 'BRL',
      price: 48.28,
      changePercent: -1.99,
      dayLow: 47.92,
      dayHigh: 48.87,
      previousClose: 48.28,
      marketTime: '2026-09-25T15:14:30.000Z',
      priceEarnings: 4.6655,
      earningsPerShare: 10.3482633,
      logoUrl: 'https://icons.brapi.dev/icons/PETR4.svg',
    });
    const user = userEvent.setup();
    render(<StockQuoteForm />);

    await user.type(screen.getByLabelText('Ticker (código da B3)'), 'PETR4');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('PETR4')).toBeInTheDocument();
    expect(screen.getByText('Petroleo Brasileiro SA Pfd')).toBeInTheDocument();
    expect(screen.getByText(/-1,99%/)).toBeInTheDocument();
    expect(getStockQuoteMock).toHaveBeenCalledWith('PETR4');
  });

  it('hides P/L and LPA for a FII (fields come back null)', async () => {
    getStockQuoteMock.mockResolvedValue({
      symbol: 'HGLG11',
      name: 'HGLG11',
      currency: 'BRL',
      price: 147.88,
      changePercent: -0.03,
      dayLow: 147.47,
      dayHigh: 148.15,
      previousClose: 147.88,
      marketTime: '2026-09-25T15:20:30.000Z',
      priceEarnings: null,
      earningsPerShare: null,
      logoUrl: null,
    });
    const user = userEvent.setup();
    render(<StockQuoteForm />);

    await user.type(screen.getByLabelText('Ticker (código da B3)'), 'HGLG11');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    await screen.findByText('Mínima/máxima do dia');
    expect(screen.queryByText('P/L')).not.toBeInTheDocument();
    expect(screen.queryByText('LPA (lucro por ação)')).not.toBeInTheDocument();
  });

  it('shows the backend error message on failure', async () => {
    getStockQuoteMock.mockRejectedValue(new Error('Ticker não encontrado.'));
    const user = userEvent.setup();
    render(<StockQuoteForm />);

    await user.type(screen.getByLabelText('Ticker (código da B3)'), 'XPTO99');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('Ticker não encontrado.')).toBeInTheDocument();
  });
});

describe('StockQuoteForm in English', () => {
  afterEach(() => {
    getStockQuoteMock.mockReset();
    localStorage.clear();
  });

  it('shows labels in English and formats numbers with en-US punctuation', async () => {
    localStorage.setItem('mil1:language', 'en');
    getStockQuoteMock.mockResolvedValue({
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
    });
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <StockQuoteForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'B3 stock/REIT quote' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Ticker (B3 code)'), 'PETR4');
    await user.click(screen.getByRole('button', { name: 'Look up' }));

    expect(await screen.findByText("Day's low/high")).toBeInTheDocument();
    expect(screen.getByText('Previous close')).toBeInTheDocument();
    expect(screen.getByText('P/E')).toBeInTheDocument();
    expect(screen.getByText('EPS (earnings per share)')).toBeInTheDocument();
    expect(screen.getByText(/R\$1,234\.50/)).toBeInTheDocument();
    expect(screen.getByText('-1.99%')).toBeInTheDocument();
    expect(screen.getByText(/Not investment advice/)).toBeInTheDocument();
  });
});
