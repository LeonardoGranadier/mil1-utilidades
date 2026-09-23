import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmailValidatorForm } from './EmailValidatorForm';

describe('EmailValidatorForm', () => {
  it('shows valid for a well-formed email', async () => {
    const user = userEvent.setup();
    render(<EmailValidatorForm />);

    await user.type(screen.getByLabelText('E-mail'), 'user@example.com');
    await user.click(screen.getByRole('button', { name: 'Validar' }));

    expect(screen.getByText('✓ formato válido')).toBeInTheDocument();
  });

  it('shows invalid for a malformed email', async () => {
    const user = userEvent.setup();
    render(<EmailValidatorForm />);

    await user.type(screen.getByLabelText('E-mail'), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Validar' }));

    expect(screen.getByText('✗ formato inválido')).toBeInTheDocument();
  });
});
