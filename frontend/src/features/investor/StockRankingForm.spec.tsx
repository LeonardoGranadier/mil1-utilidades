import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { getStockRanking } from '../../services/utilities';
import { StockRankingForm } from './StockRankingForm';

vi.mock('../../services/utilities', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/utilities')>();
  return { ...actual, getStockRanking: vi.fn() };
});

const getStockRankingMock = vi.mocked(getStockRanking);

describe('StockRankingForm', () => {
  afterEach(() => {
    getStockRankingMock.mockReset();
  });

  it('defaults to "altas" and lists the results in order', async () => {
    getStockRankingMock.mockResolvedValue([
      { symbol: 'SEQL3', name: 'Sequoia Logistica', price: 0.08, changePercent: 14.29, volume: 1_412_200, logoUrl: null },
      { symbol: 'AMBP3', name: 'Ambipar', price: 0.28, changePercent: 12, volume: 3_393_800, logoUrl: null },
    ]);
    const user = userEvent.setup();
    render(<StockRankingForm />);

    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('SEQL3')).toBeInTheDocument();
    expect(screen.getByText('AMBP3')).toBeInTheDocument();
    expect(getStockRankingMock).toHaveBeenCalledWith('altas', 10);
  });

  it('switches to "mais negociadas" (volume) when selected', async () => {
    getStockRankingMock.mockResolvedValue([
      { symbol: 'BBAS3', name: 'Banco do Brasil', price: 21.54, changePercent: 0, volume: 19_568_900, logoUrl: null },
    ]);
    const user = userEvent.setup();
    render(<StockRankingForm />);

    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'volume');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('BBAS3')).toBeInTheDocument();
    expect(getStockRankingMock).toHaveBeenCalledWith('volume', 10);
  });

  it('shows the backend error message on failure', async () => {
    getStockRankingMock.mockRejectedValue(new Error('Não foi possível obter o ranking no momento.'));
    const user = userEvent.setup();
    render(<StockRankingForm />);

    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('Não foi possível obter o ranking no momento.')).toBeInTheDocument();
  });

  it('renders the logo when present and falls back to an initial avatar on load error', async () => {
    getStockRankingMock.mockResolvedValue([
      { symbol: 'PETR4', name: 'Petrobras', price: 48.2, changePercent: -2.15, volume: 22_707_800, logoUrl: 'https://icons.brapi.dev/icons/PETR4.svg' },
      { symbol: 'MGLU3', name: 'Magazine Luiza', price: 6.42, changePercent: 1.9, volume: 19_962_500, logoUrl: null },
    ]);
    const user = userEvent.setup();
    const { container } = render(<StockRankingForm />);

    await user.click(screen.getByRole('button', { name: 'Consultar' }));
    await screen.findByText('PETR4');

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img).toHaveAttribute('src', 'https://icons.brapi.dev/icons/PETR4.svg');

    fireEvent.error(img as HTMLImageElement);

    expect(await screen.findByText('P')).toBeInTheDocument();
    expect(screen.getByText('M')).toBeInTheDocument();
  });

  it('shows "Ver todos" only when the first page comes back full, and expands the limit on click', async () => {
    const tenEntries = Array.from({ length: 10 }, (_, i) => ({
      symbol: `AAA${i}`,
      name: `Empresa ${i}`,
      price: 10,
      changePercent: 5,
      volume: 500_000,
      logoUrl: null,
    }));
    getStockRankingMock.mockResolvedValueOnce(tenEntries);
    const user = userEvent.setup();
    render(<StockRankingForm />);

    await user.click(screen.getByRole('button', { name: 'Consultar' }));
    const verTodosButton = await screen.findByRole('button', { name: 'Ver todos' });

    getStockRankingMock.mockResolvedValueOnce([...tenEntries, { symbol: 'BBB0', name: 'Empresa extra', price: 10, changePercent: 5, volume: 500_000, logoUrl: null }]);
    await user.click(verTodosButton);

    expect(await screen.findByText('BBB0')).toBeInTheDocument();
    expect(getStockRankingMock).toHaveBeenLastCalledWith('altas', 20);
    expect(screen.queryByRole('button', { name: 'Ver todos' })).not.toBeInTheDocument();
  });

  it('does not show "Ver todos" when fewer than 10 results come back', async () => {
    getStockRankingMock.mockResolvedValue([
      { symbol: 'SEQL3', name: 'Sequoia Logistica', price: 0.08, changePercent: 14.29, volume: 1_412_200, logoUrl: null },
    ]);
    const user = userEvent.setup();
    render(<StockRankingForm />);

    await user.click(screen.getByRole('button', { name: 'Consultar' }));
    await screen.findByText('SEQL3');

    expect(screen.queryByRole('button', { name: 'Ver todos' })).not.toBeInTheDocument();
  });
});

describe('StockRankingForm in English', () => {
  afterEach(() => {
    getStockRankingMock.mockReset();
    localStorage.clear();
  });

  it('shows options in English but still sends the PT API values', async () => {
    localStorage.setItem('mil1:language', 'en');
    getStockRankingMock.mockResolvedValue(
      Array.from({ length: 10 }, (_, i) => ({
        symbol: `TEST${i}`,
        name: `Test ${i}`,
        price: 1234.5,
        changePercent: 12.5,
        volume: 1000,
        logoUrl: null,
      })),
    );
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <StockRankingForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Daily ranking — B3 stocks' })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Sort by'), 'Top losers');
    await user.click(screen.getByRole('button', { name: 'Look up' }));

    expect(getStockRankingMock).toHaveBeenCalledWith('baixas', 10);
    expect(await screen.findByRole('button', { name: 'See all' })).toBeInTheDocument();
    expect(screen.getAllByText('R$1,234.50')).toHaveLength(10);
    expect(screen.getAllByText('+12.50%')).toHaveLength(10);
  });
});
