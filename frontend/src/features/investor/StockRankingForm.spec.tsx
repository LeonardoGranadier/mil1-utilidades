import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
      { symbol: 'SEQL3', name: 'Sequoia Logistica', price: 0.08, changePercent: 14.29, volume: 1_412_200 },
      { symbol: 'AMBP3', name: 'Ambipar', price: 0.28, changePercent: 12, volume: 3_393_800 },
    ]);
    const user = userEvent.setup();
    render(<StockRankingForm />);

    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('SEQL3')).toBeInTheDocument();
    expect(screen.getByText('AMBP3')).toBeInTheDocument();
    expect(getStockRankingMock).toHaveBeenCalledWith('altas', 10);
  });

  it('switches to "mais negociadas" (volume) when selected', async () => {
    getStockRankingMock.mockResolvedValue([{ symbol: 'BBAS3', name: 'Banco do Brasil', price: 21.54, changePercent: 0, volume: 19_568_900 }]);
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
});
