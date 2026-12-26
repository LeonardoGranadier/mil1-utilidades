import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getOnThisDay } from '../../services/publicData';
import { OnThisDayForm } from './OnThisDayForm';

vi.mock('../../services/publicData', () => ({ getOnThisDay: vi.fn() }));
const dayMock = vi.mocked(getOnThisDay);

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 0, 31, 12) });
  dayMock.mockReset().mockResolvedValue(
    Array.from({ length: 20 }, (_, index) => ({ text: `Fato ${index}`, year: index === 0 ? -44 : 1900 - index, url: 'https://pt.wikipedia.org/wiki/X', thumbnail: null })),
  );
});
afterEach(() => vi.useRealTimers());

describe('OnThisDayForm', () => {
  it('opens on today, shortened, and expands', async () => {
    render(<OnThisDayForm />);
    expect(await screen.findByText('31 de janeiro: acontecimentos')).toBeInTheDocument();
    expect(dayMock).toHaveBeenCalledWith('pt', 'events', 1, 31);
    expect(screen.getByText('44 a.C.')).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(15);
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar todos (20)' }));
    expect(screen.getAllByRole('link')).toHaveLength(20);
  });

  it('never asks for a day that does not exist', async () => {
    render(<OnThisDayForm />);
    await userEvent.selectOptions(screen.getByLabelText('Mês'), 'fevereiro');
    await userEvent.selectOptions(screen.getByLabelText('O que mostrar'), 'Nascimentos');
    expect(await screen.findByText('29 de fevereiro: nascimentos')).toBeInTheDocument();
    expect(dayMock).toHaveBeenLastCalledWith('pt', 'births', 2, 29);
  });

  it('offers to try again', async () => {
    dayMock.mockRejectedValueOnce(new Error('x'));
    render(<OnThisDayForm />);
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Fato 1')).toBeInTheDocument();
  });
});
