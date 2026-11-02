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

// ADR-089: o hash da entrada anterior ficava na tela depois de editar o texto.
describe('HashGeneratorForm stale output', () => {
  it('clears the hash when the text or the algorithm changes', async () => {
    const user = userEvent.setup();
    render(<HashGeneratorForm />);

    await user.type(screen.getByLabelText('Texto de entrada'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Gerar hash' }));
    expect(await screen.findByDisplayValue('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Texto de entrada'), 'd');
    expect(screen.queryByDisplayValue(/^[0-9a-f]{64}$/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Gerar hash' }));
    expect(await screen.findByDisplayValue('88d4266fd4e6338d13b845fcf289579d209c897823b9217da3e161936f031589')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Algoritmo'), 'SHA-1');
    expect(screen.queryByDisplayValue(/^[0-9a-f]{64}$/)).not.toBeInTheDocument();
  });
});
