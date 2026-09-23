import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AgeCalculatorForm } from './AgeCalculatorForm';

describe('AgeCalculatorForm', () => {
  it('computes age and days to next birthday against a given reference date', async () => {
    const user = userEvent.setup();
    render(<AgeCalculatorForm />);

    fireEvent.change(screen.getByLabelText('Data de nascimento'), { target: { value: '1990-06-15' } });
    fireEvent.change(screen.getByLabelText(/Calcular em relação a/), { target: { value: '2024-06-15' } });
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('34 ano(s), 0 mês(es) e 0 dia(s)')).toBeInTheDocument();
    expect(screen.getByText('Faltam 365 dia(s) para o próximo aniversário.')).toBeInTheDocument();
  });

  it('disables the button until a birth date is filled', () => {
    render(<AgeCalculatorForm />);
    expect(screen.getByRole('button', { name: 'Calcular' })).toBeDisabled();
  });

  it('shows an error for a birth date in the future', async () => {
    const user = userEvent.setup();
    render(<AgeCalculatorForm />);

    fireEvent.change(screen.getByLabelText('Data de nascimento'), { target: { value: '2999-01-01' } });
    fireEvent.change(screen.getByLabelText(/Calcular em relação a/), { target: { value: '2024-01-01' } });
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('A data de nascimento não pode ser no futuro.')).toBeInTheDocument();
  });
});
