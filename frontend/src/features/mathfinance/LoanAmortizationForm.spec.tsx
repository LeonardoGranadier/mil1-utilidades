import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoanAmortizationForm } from './LoanAmortizationForm';

describe('LoanAmortizationForm', () => {
  it('computes a fixed installment with 0% interest (simple division)', async () => {
    const user = userEvent.setup();
    render(<LoanAmortizationForm />);

    await user.type(screen.getByLabelText('Valor financiado (R$)'), '1200');
    await user.type(screen.getByLabelText('Taxa de juros por parcela (%)'), '0');
    await user.type(screen.getByLabelText('Número de parcelas'), '12');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('R$ 100,00')).toBeInTheDocument();
    expect(screen.getByText('R$ 1.200,00')).toBeInTheDocument();
  });

  it('shows the backend validation error for an invalid principal', async () => {
    const user = userEvent.setup();
    render(<LoanAmortizationForm />);

    await user.type(screen.getByLabelText('Valor financiado (R$)'), '0');
    await user.type(screen.getByLabelText('Taxa de juros por parcela (%)'), '2');
    await user.type(screen.getByLabelText('Número de parcelas'), '12');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('O valor financiado deve ser maior que zero.')).toBeInTheDocument();
  });

  it('shows an error for missing input', async () => {
    const user = userEvent.setup();
    render(<LoanAmortizationForm />);

    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Preencha os três campos com números válidos.')).toBeInTheDocument();
  });

  // ADR-080: antes "10.000" virava 10 e "1,99" mostrava "R$ NaN".
  it('reads Brazilian number format (thousand dot, decimal comma)', async () => {
    const user = userEvent.setup();
    render(<LoanAmortizationForm />);

    await user.type(screen.getByLabelText('Valor financiado (R$)'), '10.000');
    await user.type(screen.getByLabelText('Taxa de juros por parcela (%)'), '1,99');
    await user.type(screen.getByLabelText('Número de parcelas'), '12');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('R$ 945,02')).toBeInTheDocument();
    expect(screen.getByText('R$ 11.340,18')).toBeInTheDocument();
  });

  it('shows an error instead of "R$ NaN" for text that is not a number', async () => {
    const user = userEvent.setup();
    render(<LoanAmortizationForm />);

    await user.type(screen.getByLabelText('Valor financiado (R$)'), 'dez mil');
    await user.type(screen.getByLabelText('Taxa de juros por parcela (%)'), '2');
    await user.type(screen.getByLabelText('Número de parcelas'), '12');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Preencha os três campos com números válidos.')).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });
});
