import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CssFormatterForm } from './CssFormatterForm';

describe('CssFormatterForm', () => {
  it('formats CSS with indentation', async () => {
    const user = userEvent.setup();
    render(<CssFormatterForm />);

    fireEvent.change(screen.getByLabelText('CSS de entrada'), {
      target: { value: 'a{color:red;font-size:10px}' },
    });
    await user.click(screen.getByRole('button', { name: 'Formatar' }));

    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe('a {\n  color: red;\n  font-size: 10px\n}');
  });
});
