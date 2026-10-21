import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DiscountForm } from './DiscountForm';

describe('DiscountForm', () => {
  it('applies a percent discount by default', async () => {
    const user = userEvent.setup();
    render(<DiscountForm />);

    await user.type(screen.getByLabelText('Preço original (R$)'), '200');
    await user.type(screen.getByLabelText('Desconto (%)'), '25');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('R$ 150,00')).toBeInTheDocument();
    expect(screen.getByText('R$ 50,00')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
  });

  it('derives the discount from the final price when switched', async () => {
    const user = userEvent.setup();
    render(<DiscountForm />);

    await user.selectOptions(screen.getByLabelText('Você sabe...'), 'from-final-price');
    await user.type(screen.getByLabelText('Preço original (R$)'), '200');
    await user.type(screen.getByLabelText('Preço final (R$)'), '150');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('25%')).toBeInTheDocument();
  });

  it('shows an error for missing input', async () => {
    const user = userEvent.setup();
    render(<DiscountForm />);

    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Preencha os dois campos com números válidos.')).toBeInTheDocument();
  });

  // ADR-080: antes "49,90" era recusado.
  it('accepts a price with decimal comma', async () => {
    const user = userEvent.setup();
    render(<DiscountForm />);

    await user.type(screen.getByLabelText('Preço original (R$)'), '49,90');
    await user.type(screen.getByLabelText('Desconto (%)'), '10');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('R$ 44,91')).toBeInTheDocument();
  });
});
