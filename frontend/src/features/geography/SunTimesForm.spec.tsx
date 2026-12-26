import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BRAZIL_CITIES } from './brazilCities';
import { BRAZIL_STATES } from './brazilStates';
import { SunTimesForm } from './SunTimesForm';

beforeEach(() => localStorage.clear());

describe('SunTimesForm', () => {
  it('shows the times for the chosen city and date', async () => {
    const user = userEvent.setup();
    render(<SunTimesForm />);
    await user.selectOptions(screen.getByLabelText('Estado'), 'Rio Grande do Sul');
    expect(screen.getByLabelText('Cidade')).toHaveValue('Porto Alegre');
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-06-21' } });

    expect(screen.getByRole('heading', { name: 'Porto Alegre, 21 de junho de 2026' })).toBeInTheDocument();
    expect(screen.getByText('07:20')).toBeInTheDocument();
    expect(screen.getByText('17:33')).toBeInTheDocument();
  });

  it('explains an empty or out-of-range date, and goes back to today', async () => {
    const user = userEvent.setup();
    render(<SunTimesForm />);
    for (const value of ['', '1999-01-01']) {
      fireEvent.change(screen.getByLabelText('Data'), { target: { value } });
      expect(screen.getByRole('alert')).toHaveTextContent('entre 01/01/2020 e 31/12/2050');
    }
    await user.click(screen.getByRole('button', { name: 'Hoje' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('BRAZIL_CITIES', () => {
  it('has every city, and the capital of each state by the same name', () => {
    expect(Object.values(BRAZIL_CITIES).flat()).toHaveLength(5571);
    for (const { id, name, capital } of BRAZIL_STATES) {
      expect(BRAZIL_CITIES[id].some(([city]) => city === capital), name).toBe(true);
    }
  });

  it('keeps the time zones that differ from the rest of the state', () => {
    const offset = (state: number, city: string) => BRAZIL_CITIES[state].find(([name]) => name === city)?.[3];
    expect(offset(26, 'Fernando de Noronha')).toBe(-2);
    expect(offset(26, 'Recife')).toBe(-3);
    expect(offset(13, 'Tabatinga')).toBe(-5);
    expect(offset(13, 'Manaus')).toBe(-4);
    expect(offset(12, 'Rio Branco')).toBe(-5);
  });
});
