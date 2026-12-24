import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NameDrawForm } from './NameDrawForm';

describe('NameDrawForm', () => {
  it('draws the requested number of names', async () => {
    const user = userEvent.setup();
    render(<NameDrawForm />);
    await user.type(screen.getByLabelText('Participantes (um por linha)'), 'Ana\nBia\nana');
    await user.clear(screen.getByLabelText('Quantos sortear'));
    await user.type(screen.getByLabelText('Quantos sortear'), '2');
    await user.click(screen.getByRole('button', { name: 'Sortear' }));

    expect(screen.getByText('Resultado entre 2 participantes')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent).sort()).toEqual(['Ana', 'Bia']);
  });

  it('explains when there are not enough names', async () => {
    const user = userEvent.setup();
    render(<NameDrawForm />);
    await user.click(screen.getByRole('button', { name: 'Sortear' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Digite pelo menos um nome.');
  });
});
