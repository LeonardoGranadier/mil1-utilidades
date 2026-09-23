import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HashGeneratorForm } from './HashGeneratorForm';

describe('HashGeneratorForm', () => {
  it('generates a SHA-256 hash by default', async () => {
    const user = userEvent.setup();
    render(<HashGeneratorForm />);

    await user.type(screen.getByLabelText('Texto de entrada'), 'hello');
    await user.click(screen.getByRole('button', { name: 'Gerar hash' }));

    expect(await screen.findByDisplayValue('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')).toBeInTheDocument();
  });

  it('generates a different hash when the algorithm is switched', async () => {
    const user = userEvent.setup();
    render(<HashGeneratorForm />);

    await user.selectOptions(screen.getByLabelText('Algoritmo'), 'SHA-1');
    await user.type(screen.getByLabelText('Texto de entrada'), 'hello');
    await user.click(screen.getByRole('button', { name: 'Gerar hash' }));

    expect(await screen.findByDisplayValue('aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d')).toBeInTheDocument();
  });
});
