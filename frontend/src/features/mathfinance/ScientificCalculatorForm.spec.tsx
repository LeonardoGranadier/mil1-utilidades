import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScientificCalculatorForm } from './ScientificCalculatorForm';

describe('ScientificCalculatorForm', () => {
  it('adds two numbers via the keypad', async () => {
    const user = userEvent.setup();
    render(<ScientificCalculatorForm />);

    await user.click(screen.getByRole('button', { name: '2' }));
    await user.click(screen.getByRole('button', { name: '+' }));
    await user.click(screen.getByRole('button', { name: '3' }));
    await user.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('calculator-display')).toHaveTextContent('5');
  });

  it('computes a square root', async () => {
    const user = userEvent.setup();
    render(<ScientificCalculatorForm />);

    await user.click(screen.getByRole('button', { name: '9' }));
    await user.click(screen.getByRole('button', { name: '√' }));

    expect(screen.getByTestId('calculator-display')).toHaveTextContent('3');
  });

  it('toggles between DEG and RAD angle mode', async () => {
    const user = userEvent.setup();
    render(<ScientificCalculatorForm />);

    expect(screen.getByText('Ângulo: graus')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'DEG' }));
    expect(screen.getByText('Ângulo: radianos')).toBeInTheDocument();
  });

  it('clears the display with C', async () => {
    const user = userEvent.setup();
    render(<ScientificCalculatorForm />);

    await user.click(screen.getByRole('button', { name: '7' }));
    await user.click(screen.getByRole('button', { name: 'C' }));

    expect(screen.getByTestId('calculator-display')).toHaveTextContent('0');
  });
});
