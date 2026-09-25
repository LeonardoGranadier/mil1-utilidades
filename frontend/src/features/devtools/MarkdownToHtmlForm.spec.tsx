import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MarkdownToHtmlForm } from './MarkdownToHtmlForm';

describe('MarkdownToHtmlForm', () => {
  it('converts Markdown to HTML', async () => {
    const user = userEvent.setup();
    render(<MarkdownToHtmlForm />);

    fireEvent.change(screen.getByLabelText('Markdown de entrada'), {
      target: { value: '# Título\n\nTexto **negrito**.' },
    });
    await user.click(screen.getByRole('button', { name: 'Converter' }));

    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe('<h1>Título</h1>\n<p>Texto <strong>negrito</strong>.</p>\n');
  });
});
