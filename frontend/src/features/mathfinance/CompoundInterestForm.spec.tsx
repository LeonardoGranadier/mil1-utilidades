import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CompoundInterestForm } from './CompoundInterestForm';

describe('CompoundInterestForm', () => {
  it('computes compound interest', async () => {
    const user = userEvent.setup();
    render(<CompoundInterestForm />);

    await user.type(screen.getByLabelText('Valor inicial (R$)'), '1000');
    await user.type(screen.getByLabelText('Taxa por período (%)'), '10');
    await user.type(screen.getByLabelText('Número de períodos'), '2');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('R$ 210,00')).toBeInTheDocument();
    expect(screen.getByText('R$ 1.210,00')).toBeInTheDocument();
  });

  it('shows an error for missing input', async () => {
    const user = userEvent.setup();
    render(<CompoundInterestForm />);

    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Preencha os três campos com números válidos.')).toBeInTheDocument();
  });

  // ADR-080: antes "1.000" virava 1 (total de R$ 1,13).
  it('reads "1.000" as one thousand', async () => {
    const user = userEvent.setup();
    render(<CompoundInterestForm />);

    await user.type(screen.getByLabelText('Valor inicial (R$)'), '1.000');
    await user.type(screen.getByLabelText('Taxa por período (%)'), '10');
    await user.type(screen.getByLabelText('Número de períodos'), '2');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('R$ 1.210,00')).toBeInTheDocument();
  });
});
