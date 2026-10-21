import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PercentageForm } from './PercentageForm';

describe('PercentageForm', () => {
  it('computes X% of Y by default', async () => {
    const user = userEvent.setup();
    render(<PercentageForm />);

    await user.type(screen.getByLabelText('X'), '20');
    await user.type(screen.getByLabelText('Y'), '50');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('20% de 50 = 10')).toBeInTheDocument();
  });

  it('computes what % X is of Y', async () => {
    const user = userEvent.setup();
    render(<PercentageForm />);

    await user.selectOptions(screen.getByLabelText('O que você quer calcular?'), 'what-percent');
    await user.type(screen.getByLabelText('X'), '10');
    await user.type(screen.getByLabelText('Y'), '50');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('10 é 20% de 50')).toBeInTheDocument();
  });

  it('applies a percent increase to a value', async () => {
    const user = userEvent.setup();
    render(<PercentageForm />);

    await user.selectOptions(screen.getByLabelText('O que você quer calcular?'), 'apply-change');
    await user.type(screen.getByLabelText('Valor'), '100');
    await user.type(screen.getByLabelText('Porcentagem'), '10');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('100 aumentado em 10% = 110')).toBeInTheDocument();
  });

  it('shows an error for missing input', async () => {
    const user = userEvent.setup();
    render(<PercentageForm />);

    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Preencha os dois campos com números válidos.')).toBeInTheDocument();
  });

  // ADR-080: antes mostrava "5 é NaN% de 0".
  it('shows an error when Y is zero in "X é que % de Y"', async () => {
    const user = userEvent.setup();
    render(<PercentageForm />);

    await user.selectOptions(screen.getByLabelText('O que você quer calcular?'), 'what-percent');
    await user.type(screen.getByLabelText('X'), '5');
    await user.type(screen.getByLabelText('Y'), '0');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Y não pode ser zero (seria uma divisão por zero).')).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  it('accepts a decimal comma', async () => {
    const user = userEvent.setup();
    render(<PercentageForm />);

    await user.type(screen.getByLabelText('X'), '12,5');
    await user.type(screen.getByLabelText('Y'), '80');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('12,5% de 80 = 10')).toBeInTheDocument();
  });
});
