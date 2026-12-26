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

  it.each([
    ['from-percent', 'Desconto (%)', '0', '10', 'O preço original deve ser maior que zero.'],
    ['from-percent', 'Desconto (%)', '100', '150', 'O desconto deve estar entre 0% e 100%.'],
    ['from-final-price', 'Preço final (R$)', '100', '120', 'O preço final deve estar entre zero e o preço original.'],
  ])('refuses values that are not a discount (%s, %s, %s, %s)', async (mode, label, price, second, message) => {
    const user = userEvent.setup();
    render(<DiscountForm />);
    await user.selectOptions(screen.getByLabelText('Você sabe...'), mode);
    await user.type(screen.getByLabelText('Preço original (R$)'), price);
    await user.type(screen.getByLabelText(label), second);
    await user.click(screen.getByRole('button', { name: 'Calcular' }));
    expect(screen.getByText(message)).toBeInTheDocument();
  });
});
