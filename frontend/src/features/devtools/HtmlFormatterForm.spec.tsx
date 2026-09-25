import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HtmlFormatterForm } from './HtmlFormatterForm';

// fireEvent.change (não userEvent.type) pelo mesmo motivo do JsonFormatterForm:
// `<`/`>`/chaves têm significado especial pro userEvent.type.
describe('HtmlFormatterForm', () => {
  it('formats HTML with indentation', async () => {
    const user = userEvent.setup();
    render(<HtmlFormatterForm />);

    fireEvent.change(screen.getByLabelText('HTML de entrada'), { target: { value: '<div><p>oi</p></div>' } });
    await user.click(screen.getByRole('button', { name: 'Formatar' }));

    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe('<div>\n  <p>oi</p>\n</div>');
  });
});
