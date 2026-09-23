import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Base64Form } from './Base64Form';

describe('Base64Form', () => {
  it('encodes text by default', async () => {
    const user = userEvent.setup();
    render(<Base64Form />);

    await user.type(screen.getByLabelText('Texto de entrada'), 'hello');
    await user.click(screen.getByRole('button', { name: 'Codificar' }));

    expect(screen.getByDisplayValue('aGVsbG8=')).toBeInTheDocument();
  });

  it('decodes Base64 when mode is switched', async () => {
    const user = userEvent.setup();
    render(<Base64Form />);

    await user.selectOptions(screen.getByLabelText('Modo'), 'decode');
    await user.type(screen.getByLabelText('Texto de entrada'), 'aGVsbG8=');
    await user.click(screen.getByRole('button', { name: 'Decodificar' }));

    expect(screen.getByDisplayValue('hello')).toBeInTheDocument();
  });

  it('shows an error for invalid Base64', async () => {
    const user = userEvent.setup();
    render(<Base64Form />);

    await user.selectOptions(screen.getByLabelText('Modo'), 'decode');
    await user.type(screen.getByLabelText('Texto de entrada'), 'not-valid-base64!!!');
    await user.click(screen.getByRole('button', { name: 'Decodificar' }));

    expect(await screen.findByText('Base64 inválido.')).toBeInTheDocument();
  });
});
