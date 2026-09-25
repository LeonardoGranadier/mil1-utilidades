import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SqlFormatterForm } from './SqlFormatterForm';

describe('SqlFormatterForm', () => {
  it('formats a SELECT statement', async () => {
    const user = userEvent.setup();
    render(<SqlFormatterForm />);

    fireEvent.change(screen.getByLabelText('SQL de entrada'), {
      target: { value: 'select a,b from t where x=1' },
    });
    await user.click(screen.getByRole('button', { name: 'Formatar' }));

    const [, output] = screen.getAllByRole('textbox') as HTMLTextAreaElement[];
    expect(output.value).toBe('select\n  a,\n  b\nfrom\n  t\nwhere\n  x = 1');
  });

  it('shows a friendly error for invalid SQL', async () => {
    const user = userEvent.setup();
    render(<SqlFormatterForm />);

    fireEvent.change(screen.getByLabelText('SQL de entrada'), { target: { value: 'select * from (((' } });
    await user.click(screen.getByRole('button', { name: 'Formatar' }));

    expect(await screen.findByText('SQL inválido — não foi possível formatar.')).toBeInTheDocument();
  });
});
