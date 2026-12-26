import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TimeZonesForm } from './TimeZonesForm';

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-26T18:00:00Z') });
});
afterEach(() => vi.useRealTimers());

const row = (city: string) => screen.getByText(city, { selector: 'strong' }).closest('li')!;
const base = () => screen.getByLabelText('Cidade de referência');
const when = () => screen.getByLabelText('Data e hora nessa cidade');

describe('TimeZonesForm', () => {
  it('shows the current time in other cities', async () => {
    render(<TimeZonesForm />);
    await userEvent.selectOptions(base(), 'America/Sao_Paulo');
    expect(when()).toHaveValue('2026-12-26T15:00');
    expect(row('Lisboa')).toHaveTextContent('+3 h');
    expect(row('Lisboa')).toHaveTextContent('18:00');
    expect(row('Tóquio')).toHaveTextContent('amanhã');
    expect(row('Tóquio')).toHaveTextContent('03:00');
  });

  it('uses the chosen date, with its daylight saving time, and goes back to now', async () => {
    render(<TimeZonesForm />);
    await userEvent.selectOptions(base(), 'America/Sao_Paulo');
    fireEvent.change(when(), { target: { value: '2026-07-10T09:00' } });
    expect(row('Lisboa')).toHaveTextContent('+4 h');
    expect(row('Lisboa')).toHaveTextContent('13:00');
    await userEvent.click(screen.getByRole('button', { name: 'Usar a hora de agora' }));
    expect(row('Lisboa')).toHaveTextContent('18:00');
  });

  it('adds and removes cities, including half-hour offsets', async () => {
    render(<TimeZonesForm />);
    await userEvent.selectOptions(base(), 'America/Sao_Paulo');
    await userEvent.selectOptions(screen.getByLabelText('Adicionar cidade'), 'Asia/Kolkata');
    expect(row('Nova Délhi e Mumbai')).toHaveTextContent('+8 h 30 min');
    await userEvent.click(screen.getByRole('button', { name: 'Remover Tóquio' }));
    expect(screen.queryByRole('button', { name: 'Remover Tóquio' })).not.toBeInTheDocument();
  });

  it('asks for a valid date', () => {
    render(<TimeZonesForm />);
    fireEvent.change(when(), { target: { value: '' } });
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
