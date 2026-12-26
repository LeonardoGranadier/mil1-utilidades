import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getRateHistory } from '../../services/publicData';
import { RateHistoryForm } from './RateHistoryForm';

vi.mock('../../services/publicData', () => ({ getRateHistory: vi.fn() }));
const ratesMock = vi.mocked(getRateHistory);

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 26, 12) });
  ratesMock.mockReset().mockResolvedValue([
    { date: '2025-12-26', value: 5 },
    { date: '2026-06-10', value: 6.5 },
    { date: '2026-12-24', value: 5.5 },
  ]);
});
afterEach(() => vi.useRealTimers());

describe('RateHistoryForm', () => {
  it('opens on the dollar over one year and can be read by keyboard', async () => {
    render(<RateHistoryForm />);
    const chart = await screen.findByRole('slider');
    expect(ratesMock).toHaveBeenCalledWith('USD', '2025-12-26');
    expect(chart).toHaveAttribute('aria-valuetext', expect.stringMatching(/^24 de dez\. de 2026: R\$\s5,50$/));
    expect(screen.getByText('+10,0%')).toBeInTheDocument();
    fireEvent.keyDown(chart, { key: 'ArrowLeft' });
    expect(chart).toHaveAttribute('aria-valuetext', expect.stringMatching(/^10 de jun\. de 2026: R\$\s6,50$/));
    fireEvent.keyDown(chart, { key: 'Home' });
    fireEvent.keyDown(chart, { key: 'ArrowLeft' });
    expect(chart).toHaveAttribute('aria-valuenow', '0');
  });

  it('changes currency and period, and retries', async () => {
    render(<RateHistoryForm />);
    await screen.findByRole('slider');
    ratesMock.mockRejectedValueOnce(new Error('x'));
    await userEvent.selectOptions(screen.getByLabelText('Moeda'), 'EUR');
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    await screen.findByRole('slider');
    await userEvent.selectOptions(screen.getByLabelText('Período'), '10 anos');
    expect(ratesMock).toHaveBeenLastCalledWith('EUR', '2016-12-26');
  });
});
