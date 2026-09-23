import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GradientGeneratorForm } from './GradientGeneratorForm';

describe('GradientGeneratorForm', () => {
  it('generates a linear-gradient with the default 2 colors and angle', async () => {
    const user = userEvent.setup();
    render(<GradientGeneratorForm />);

    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(await screen.findByText('linear-gradient(90deg, #6d28d9 0%, #06b6d4 100%)')).toBeInTheDocument();
  });

  it('generates a radial-gradient when switched', async () => {
    const user = userEvent.setup();
    render(<GradientGeneratorForm />);

    await user.selectOptions(screen.getByLabelText('Tipo'), 'radial');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(await screen.findByText('radial-gradient(circle, #6d28d9 0%, #06b6d4 100%)')).toBeInTheDocument();
  });

  it('adds a third color and includes it in the gradient', async () => {
    const user = userEvent.setup();
    render(<GradientGeneratorForm />);

    await user.click(screen.getByRole('button', { name: '+ Adicionar cor' }));
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(await screen.findByText('linear-gradient(90deg, #6d28d9 0%, #06b6d4 50%, #ffffff 100%)')).toBeInTheDocument();
  });

  it('removes a color when there are more than 2', async () => {
    const user = userEvent.setup();
    render(<GradientGeneratorForm />);

    await user.click(screen.getByRole('button', { name: '+ Adicionar cor' }));
    await user.click(screen.getByRole('button', { name: 'Remover cor 1' }));
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(await screen.findByText('linear-gradient(90deg, #06b6d4 0%, #ffffff 100%)')).toBeInTheDocument();
  });

  it('shows an error for an invalid color', async () => {
    const user = userEvent.setup();
    render(<GradientGeneratorForm />);

    const firstColorInput = screen.getByLabelText('Cor 1');
    await user.clear(firstColorInput);
    await user.type(firstColorInput, 'not-a-color');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(await screen.findByText(/não é uma cor HEX válida/)).toBeInTheDocument();
  });
});
