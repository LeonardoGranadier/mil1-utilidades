import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RandomNumberForm } from './RandomNumberForm';

describe('RandomNumberForm', () => {
  it('generates 5 numbers between 1 and 100 by default', async () => {
    const user = userEvent.setup();
    render(<RandomNumberForm />);

    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    const text = (await screen.findByText(/,/)).textContent ?? '';
    const numbers = text.split(', ').map(Number);
    expect(numbers).toHaveLength(5);
    numbers.forEach((n) => {
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(100);
    });
  });

  it('generates unique numbers when the checkbox is checked', async () => {
    const user = userEvent.setup();
    render(<RandomNumberForm />);

    await user.click(screen.getByLabelText('Não repetir números'));
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    const text = (await screen.findByText(/,/)).textContent ?? '';
    const numbers = text.split(', ').map(Number);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it('shows an error when min is greater than max', async () => {
    const user = userEvent.setup();
    render(<RandomNumberForm />);

    await user.clear(screen.getByLabelText('Mínimo'));
    await user.type(screen.getByLabelText('Mínimo'), '200');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(await screen.findByText('O valor mínimo não pode ser maior que o máximo.')).toBeInTheDocument();
  });

  it('reads limits as Brazilians write them, and never draws NaN', async () => {
    render(<RandomNumberForm />);
    const set = async (label: string, value: string) => {
      await userEvent.clear(screen.getByLabelText(label));
      await userEvent.type(screen.getByLabelText(label), value);
    };
    await set('Mínimo', '1.000');
    await set('Máximo', '1.000');
    await set('Quantidade', '1');
    await userEvent.click(screen.getByRole('button', { name: 'Gerar' }));
    expect(screen.getByText('1000')).toBeInTheDocument();
    await set('Mínimo', 'abc');
    await userEvent.click(screen.getByRole('button', { name: 'Gerar' }));
    expect(screen.getByText('Digite números válidos no mínimo e no máximo.')).toBeInTheDocument();
  });
});
