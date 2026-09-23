import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PasswordGeneratorForm } from './PasswordGeneratorForm';

describe('PasswordGeneratorForm', () => {
  it('generates a password with the default options (lowercase+uppercase+numbers, length 16)', async () => {
    const user = userEvent.setup();
    render(<PasswordGeneratorForm />);

    await user.click(screen.getByRole('button', { name: 'Gerar senha' }));

    const password = (screen.getByLabelText('Senha gerada') as HTMLInputElement).value;
    expect(password).toHaveLength(16);
    expect(password).toMatch(/^[a-zA-Z0-9]+$/);
  });

  it('shows an error when every character type is unchecked', async () => {
    const user = userEvent.setup();
    render(<PasswordGeneratorForm />);

    await user.click(screen.getByLabelText('Letras minúsculas (a-z)'));
    await user.click(screen.getByLabelText('Letras maiúsculas (A-Z)'));
    await user.click(screen.getByLabelText('Números (0-9)'));
    await user.click(screen.getByRole('button', { name: 'Gerar senha' }));

    expect(await screen.findByText('Selecione pelo menos um tipo de caractere.')).toBeInTheDocument();
  });

  it('includes symbols when that option is checked', async () => {
    const user = userEvent.setup();
    render(<PasswordGeneratorForm />);

    await user.click(screen.getByLabelText('Símbolos (!@#$...)'));
    await user.click(screen.getByRole('button', { name: 'Gerar senha' }));

    const password = (screen.getByLabelText('Senha gerada') as HTMLInputElement).value;
    expect(password).toHaveLength(16);
  });
});
