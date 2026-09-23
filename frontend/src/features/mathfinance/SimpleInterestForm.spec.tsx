import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SimpleInterestForm } from './SimpleInterestForm';

describe('SimpleInterestForm', () => {
  it('computes simple interest', async () => {
    const user = userEvent.setup();
    render(<SimpleInterestForm />);

    await user.type(screen.getByLabelText('Valor inicial (R$)'), '1000');
    await user.type(screen.getByLabelText('Taxa por período (%)'), '2');
    await user.type(screen.getByLabelText('Número de períodos'), '6');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('R$ 120,00')).toBeInTheDocument();
    expect(screen.getByText('R$ 1.120,00')).toBeInTheDocument();
  });

  it('shows an error for missing input', async () => {
    const user = userEvent.setup();
    render(<SimpleInterestForm />);

    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Preencha os três campos com números válidos.')).toBeInTheDocument();
  });
});
