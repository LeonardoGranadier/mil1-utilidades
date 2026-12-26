import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProfitMarginForm } from './ProfitMarginForm';

describe('ProfitMarginForm', () => {
  it('computes margin and markup from cost and price by default', async () => {
    const user = userEvent.setup();
    render(<ProfitMarginForm />);

    await user.type(screen.getByLabelText('Custo (R$)'), '50');
    await user.type(screen.getByLabelText('Preço de venda (R$)'), '100');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('50%')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('derives the sale price from a target margin', async () => {
    const user = userEvent.setup();
    render(<ProfitMarginForm />);

    await user.selectOptions(
      screen.getByLabelText('O que você quer calcular?'),
      'price-from-margin',
    );
    await user.type(screen.getByLabelText('Custo (R$)'), '50');
    await user.type(screen.getByLabelText('Margem-alvo (%)'), '50');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('R$ 100,00')).toBeInTheDocument();
  });

  it('shows an error for a margin of 100% or more', async () => {
    const user = userEvent.setup();
    render(<ProfitMarginForm />);

    await user.selectOptions(
      screen.getByLabelText('O que você quer calcular?'),
      'price-from-margin',
    );
    await user.type(screen.getByLabelText('Custo (R$)'), '50');
    await user.type(screen.getByLabelText('Margem-alvo (%)'), '100');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText(/./, { selector: '.error' })).toBeInTheDocument();
  });

  it('shows an error for missing input', async () => {
    const user = userEvent.setup();
    render(<ProfitMarginForm />);

    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Preencha os dois campos com números válidos.')).toBeInTheDocument();
  });

  it('refuses a zero cost instead of showing a markup of 0%', async () => {
    const user = userEvent.setup();
    render(<ProfitMarginForm />);
    await user.type(screen.getByLabelText('Custo (R$)'), '0');
    await user.type(screen.getByLabelText('Preço de venda (R$)'), '100');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));
    expect(screen.getByText('O custo e o preço de venda devem ser maiores que zero.')).toBeInTheDocument();
  });
});
