import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JsFormatterForm } from './JsFormatterForm';

describe('JsFormatterForm', () => {
  it('formats a function declaration with indentation', async () => {
    const user = userEvent.setup();
    render(<JsFormatterForm />);

    fireEvent.change(screen.getByLabelText('JavaScript de entrada'), {
      target: { value: 'function f(a,b){return a+b}' },
    });
    await user.click(screen.getByRole('button', { name: 'Formatar' }));

    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe('function f(a, b) {\n  return a + b\n}');
  });
});
