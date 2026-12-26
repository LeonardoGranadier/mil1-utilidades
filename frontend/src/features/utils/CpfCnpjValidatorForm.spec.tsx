import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CpfCnpjValidatorForm } from './CpfCnpjValidatorForm';

describe('CpfCnpjValidatorForm', () => {
  it('validates a correct CPF and shows it formatted', async () => {
    const user = userEvent.setup();
    render(<CpfCnpjValidatorForm />);

    await user.type(screen.getByLabelText('CPF ou CNPJ'), '12345678909');
    await user.click(screen.getByRole('button', { name: 'Validar' }));

    expect(screen.getByText('CPF 123.456.789-09')).toBeInTheDocument();
    expect(screen.getByText('✓ válido')).toBeInTheDocument();
  });

  it('validates a correct CNPJ and shows it formatted', async () => {
    const user = userEvent.setup();
    render(<CpfCnpjValidatorForm />);

    await user.type(screen.getByLabelText('CPF ou CNPJ'), '12345678000195');
    await user.click(screen.getByRole('button', { name: 'Validar' }));

    expect(screen.getByText('CNPJ 12.345.678/0001-95')).toBeInTheDocument();
    expect(screen.getByText('✓ válido')).toBeInTheDocument();
  });

  it('flags an invalid check digit as invalid, not just rejected', async () => {
    const user = userEvent.setup();
    render(<CpfCnpjValidatorForm />);

    await user.type(screen.getByLabelText('CPF ou CNPJ'), '12345678900');
    await user.click(screen.getByRole('button', { name: 'Validar' }));

    expect(screen.getByText('CPF 123.456.789-00')).toBeInTheDocument();
    expect(screen.getByText('✗ inválido')).toBeInTheDocument();
  });

  it('shows a length error for input that is neither 11 nor 14 digits', async () => {
    const user = userEvent.setup();
    render(<CpfCnpjValidatorForm />);

    await user.type(screen.getByLabelText('CPF ou CNPJ'), '123');
    await user.click(screen.getByRole('button', { name: 'Validar' }));

    expect(screen.getByText('Isso não parece um CPF (11 dígitos) nem um CNPJ (14 caracteres).')).toBeInTheDocument();
  });
});
