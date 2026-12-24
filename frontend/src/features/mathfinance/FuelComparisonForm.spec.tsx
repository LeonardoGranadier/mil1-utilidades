import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FuelComparisonForm } from './FuelComparisonForm';

async function calculate(values: Record<string, string>) {
  const user = userEvent.setup();
  render(<FuelComparisonForm />);
  for (const [label, value] of Object.entries(values)) await user.type(screen.getByLabelText(label), value);
  await user.click(screen.getByRole('button', { name: 'Calcular' }));
}

describe('FuelComparisonForm', () => {
  it('uses the 70% rule and accepts pump prices with three decimals', async () => {
    await calculate({ 'Preço do álcool (R$/litro)': '3.899', 'Preço da gasolina (R$/litro)': '5,999' });
    expect(screen.getByText('Abasteça com álcool')).toBeInTheDocument();
    expect(screen.getByText(/regra dos 70%/)).toBeInTheDocument();
  });

  it('shows the cost per km when the consumption is given', async () => {
    await calculate({
      'Preço do álcool (R$/litro)': '4,40',
      'Preço da gasolina (R$/litro)': '6,00',
      'Consumo com álcool (km/l, opcional)': '9',
      'Consumo com gasolina (km/l, opcional)': '12',
    });
    expect(screen.getByText('Abasteça com álcool')).toBeInTheDocument();
    expect(screen.getByText(/R\$\s0,489/)).toBeInTheDocument();
  });

  it('asks for both consumptions', async () => {
    await calculate({
      'Preço do álcool (R$/litro)': '4',
      'Preço da gasolina (R$/litro)': '6',
      'Consumo com álcool (km/l, opcional)': '9',
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Preencha os dois consumos');
  });
});
