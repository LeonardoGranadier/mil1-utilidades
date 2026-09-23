import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NumberToWordsForm } from './NumberToWordsForm';

describe('NumberToWordsForm', () => {
  it('converts a plain integer to words by default', async () => {
    const user = userEvent.setup();
    render(<NumberToWordsForm />);

    await user.type(screen.getByLabelText('Número'), '1234');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(screen.getByText('mil duzentos e trinta e quatro')).toBeInTheDocument();
  });

  it('converts a Brazilian-formatted decimal value to reais when currency mode is selected', async () => {
    const user = userEvent.setup();
    render(<NumberToWordsForm />);

    await user.selectOptions(screen.getByLabelText('Tipo de conversão'), 'Valor em reais (R$)');
    await user.type(screen.getByLabelText('Número'), '1.234,56');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(screen.getByText('mil duzentos e trinta e quatro reais e cinquenta e seis centavos')).toBeInTheDocument();
  });

  it('shows an error for input that cannot be parsed as a number', async () => {
    const user = userEvent.setup();
    render(<NumberToWordsForm />);

    await user.type(screen.getByLabelText('Número'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(
      await screen.findByText('Não foi possível converter esse valor. Confira se digitou um número válido.'),
    ).toBeInTheDocument();
  });
});
