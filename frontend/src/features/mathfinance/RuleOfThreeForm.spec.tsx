import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RuleOfThreeForm } from './RuleOfThreeForm';

describe('RuleOfThreeForm', () => {
  it('solves a direct proportion by default', async () => {
    const user = userEvent.setup();
    render(<RuleOfThreeForm />);

    await user.type(screen.getByLabelText('A'), '2');
    await user.type(screen.getByLabelText('B'), '10');
    await user.type(screen.getByLabelText('C'), '5');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('25')).toBeInTheDocument();
  });

  it('solves an inverse proportion when selected', async () => {
    const user = userEvent.setup();
    render(<RuleOfThreeForm />);

    await user.selectOptions(screen.getByLabelText('Tipo de proporção'), 'inverse');
    await user.type(screen.getByLabelText('A'), '4');
    await user.type(screen.getByLabelText('B'), '6');
    await user.type(screen.getByLabelText('C'), '8');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('3')).toBeInTheDocument();
  });

  it('shows an error for missing input', async () => {
    const user = userEvent.setup();
    render(<RuleOfThreeForm />);

    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Preencha os três campos com números válidos.')).toBeInTheDocument();
  });

  it('shows an error for a division by zero', async () => {
    const user = userEvent.setup();
    render(<RuleOfThreeForm />);

    await user.type(screen.getByLabelText('A'), '0');
    await user.type(screen.getByLabelText('B'), '10');
    await user.type(screen.getByLabelText('C'), '5');
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Não é possível dividir por zero com esses valores.')).toBeInTheDocument();
  });
});
