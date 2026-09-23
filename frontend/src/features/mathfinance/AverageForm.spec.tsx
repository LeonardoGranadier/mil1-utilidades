import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AverageForm } from './AverageForm';

describe('AverageForm', () => {
  it('computes a simple average by default', async () => {
    const user = userEvent.setup();
    render(<AverageForm />);

    await user.type(screen.getByLabelText('Números (separados por vírgula ou espaço)'), '2, 4, 6');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('4')).toBeInTheDocument();
  });

  it('computes a weighted average when switched', async () => {
    const user = userEvent.setup();
    render(<AverageForm />);

    await user.selectOptions(screen.getByLabelText('Tipo'), 'weighted');
    await user.type(screen.getByLabelText('Um par "valor,peso" por linha'), '8,2{enter}5,1');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('7')).toBeInTheDocument();
  });

  it('shows an error for empty input', async () => {
    const user = userEvent.setup();
    render(<AverageForm />);

    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Digite números separados por vírgula ou espaço.')).toBeInTheDocument();
  });
});
