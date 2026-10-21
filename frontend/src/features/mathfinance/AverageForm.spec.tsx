import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AverageForm } from './AverageForm';

describe('AverageForm', () => {
  it('computes a simple average by default', async () => {
    const user = userEvent.setup();
    render(<AverageForm />);

    await user.type(screen.getByLabelText('Números (separados por vírgula, espaço ou ponto e vírgula)'), '2, 4, 6');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('4')).toBeInTheDocument();
  });

  it('computes a weighted average when switched', async () => {
    const user = userEvent.setup();
    render(<AverageForm />);

    await user.selectOptions(screen.getByLabelText('Tipo'), 'weighted');
    await user.type(screen.getByLabelText('Um par "valor,peso" por linha (com decimais: "7,5;2")'), '8,2{enter}5,1');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('7')).toBeInTheDocument();
  });

  it('shows an error for empty input', async () => {
    const user = userEvent.setup();
    render(<AverageForm />);

    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Digite números separados por vírgula, espaço ou ponto e vírgula (com decimais, use ponto e vírgula: 7,5; 8; 9,25).')).toBeInTheDocument();
  });

  // ADR-080: antes "7,5 8,5 9" virava 7, 5, 8, 5 e 9 (média 6,8).
  it('reads decimal commas in a space-separated list', async () => {
    const user = userEvent.setup();
    render(<AverageForm />);

    await user.type(screen.getByLabelText('Números (separados por vírgula, espaço ou ponto e vírgula)'), '7,5 8,5 9');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('8,3333')).toBeInTheDocument();
  });
});
