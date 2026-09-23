import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GeneratePersonForm } from './GeneratePersonForm';

describe('GeneratePersonForm', () => {
  it('generates a person with all the fields filled in on click', async () => {
    const user = userEvent.setup();
    render(<GeneratePersonForm />);

    expect(screen.queryByText('CPF')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Gerar pessoa' }));

    expect(screen.getByText('CPF')).toBeInTheDocument();
    expect(screen.getByText('E-mail')).toBeInTheDocument();
    expect(screen.getByText('Telefone')).toBeInTheDocument();
    expect(screen.getByText('Endereço')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gerar outra pessoa' })).toBeInTheDocument();
  });

  it('copies the generated data to the clipboard', async () => {
    const user = userEvent.setup();
    // Depois de userEvent.setup(): ele define seu próprio navigator.clipboard
    // internamente, sobrescrevendo qualquer stub definido antes.
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<GeneratePersonForm />);

    await user.click(screen.getByRole('button', { name: 'Gerar pessoa' }));
    await user.click(screen.getByRole('button', { name: 'Copiar tudo' }));

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0]?.[0]).toContain('CPF:');
    expect(await screen.findByRole('button', { name: 'Copiado!' })).toBeInTheDocument();
  });
});
