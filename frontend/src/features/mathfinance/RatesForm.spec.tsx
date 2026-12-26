import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getFocusForecasts, getRates } from '../../services/publicData';
import { RatesForm } from './RatesForm';

vi.mock('../../services/publicData', () => ({ getRates: vi.fn(), getFocusForecasts: vi.fn() }));
const ratesMock = vi.mocked(getRates);
const focusMock = vi.mocked(getFocusForecasts);

beforeEach(() => {
  localStorage.clear();
  ratesMock.mockReset().mockResolvedValue({
    selic: { date: '2026-12-26', value: 13.75 },
    cdi: null,
    savings: { date: '2026-12-23', value: 0.6694 },
    inflation: { date: '2026-11-01', value: 4.82 },
    dollar: { date: '2026-12-24', value: 5.6779 },
  });
  focusMock.mockReset().mockResolvedValue([{ indicator: 'Selic', year: 2027, value: 12.75, date: '2026-12-18' }]);
});

describe('RatesForm', () => {
  it('shows each rate with its date, even when one is missing', async () => {
    render(<RatesForm />);
    expect(await screen.findByText('13,75% ao ano')).toBeInTheDocument();
    expect(screen.getByText('0,67% ao mês')).toBeInTheDocument();
    expect(screen.getByText('novembro de 2026')).toBeInTheDocument();
    expect(screen.getByText('R$ 5,6779')).toBeInTheDocument();
    expect(screen.getByText('24/12/2026')).toBeInTheDocument();
    expect(screen.getByText('indisponível agora')).toBeInTheDocument();
    expect(await screen.findByText('Selic no fim de 2027')).toBeInTheDocument();
  });

  it('works without the forecasts, and retries the rates', async () => {
    focusMock.mockRejectedValue(new Error('x'));
    ratesMock.mockRejectedValueOnce(new Error('x'));
    render(<RatesForm />);
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('13,75% ao ano')).toBeInTheDocument();
    expect(screen.queryByText('O que o mercado espera')).not.toBeInTheDocument();
  });
});
