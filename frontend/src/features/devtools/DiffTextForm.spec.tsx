import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DiffTextForm } from './DiffTextForm';

describe('DiffTextForm', () => {
  it('shows added/removed/equal lines for two different texts', async () => {
    const user = userEvent.setup();
    render(<DiffTextForm />);

    fireEvent.change(screen.getByLabelText('Original'), { target: { value: 'a\nb\nc' } });
    fireEvent.change(screen.getByLabelText('Modificado'), { target: { value: 'a\nx\nc' } });
    await user.click(screen.getByRole('button', { name: 'Comparar' }));

    expect(screen.getByText('b')).toBeInTheDocument();
    expect(screen.getByText('x')).toBeInTheDocument();
    expect(screen.getAllByText('a')).not.toHaveLength(0);
  });

  it('shows a message when the texts are identical', async () => {
    const user = userEvent.setup();
    render(<DiffTextForm />);

    fireEvent.change(screen.getByLabelText('Original'), { target: { value: 'igual' } });
    fireEvent.change(screen.getByLabelText('Modificado'), { target: { value: 'igual' } });
    await user.click(screen.getByRole('button', { name: 'Comparar' }));

    expect(await screen.findByText('Os dois textos são idênticos.')).toBeInTheDocument();
  });

  it('shows a friendly error when a text exceeds the line limit', async () => {
    const user = userEvent.setup();
    render(<DiffTextForm />);

    const huge = Array.from({ length: 1001 }, (_, i) => `linha ${i}`).join('\n');
    fireEvent.change(screen.getByLabelText('Original'), { target: { value: huge } });
    fireEvent.change(screen.getByLabelText('Modificado'), { target: { value: 'a' } });
    await user.click(screen.getByRole('button', { name: 'Comparar' }));

    expect(await screen.findByText('Cada texto pode ter no máximo 1000 linhas.')).toBeInTheDocument();
  });
});
