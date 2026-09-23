import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UrlEncodeForm } from './UrlEncodeForm';

describe('UrlEncodeForm', () => {
  it('encodes text by default', async () => {
    const user = userEvent.setup();
    render(<UrlEncodeForm />);

    await user.type(screen.getByLabelText('Texto de entrada'), 'a b&c');
    await user.click(screen.getByRole('button', { name: 'Codificar' }));

    expect(screen.getByDisplayValue('a%20b%26c')).toBeInTheDocument();
  });

  it('decodes text when mode is switched', async () => {
    const user = userEvent.setup();
    render(<UrlEncodeForm />);

    await user.selectOptions(screen.getByLabelText('Modo'), 'decode');
    await user.type(screen.getByLabelText('Texto de entrada'), 'a%20b%26c');
    await user.click(screen.getByRole('button', { name: 'Decodificar' }));

    expect(screen.getByDisplayValue('a b&c')).toBeInTheDocument();
  });

  it('shows an error for a malformed percent-sequence', async () => {
    const user = userEvent.setup();
    render(<UrlEncodeForm />);

    await user.selectOptions(screen.getByLabelText('Modo'), 'decode');
    await user.type(screen.getByLabelText('Texto de entrada'), '100%');
    await user.click(screen.getByRole('button', { name: 'Decodificar' }));

    expect(await screen.findByText(/./, { selector: '.error' })).toBeInTheDocument();
  });
});
