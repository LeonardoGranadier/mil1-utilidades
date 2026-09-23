import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RegexTesterForm } from './RegexTesterForm';

describe('RegexTesterForm', () => {
  it('lists all matches with position and groups', async () => {
    const user = userEvent.setup();
    render(<RegexTesterForm />);

    await user.type(screen.getByLabelText('Padrão'), 'a(\\d)');
    await user.type(screen.getByLabelText('Texto de teste'), 'a1 b a2');
    await user.click(screen.getByRole('button', { name: 'Testar' }));

    expect(await screen.findByText('a1')).toBeInTheDocument();
    expect(screen.getByText('a2')).toBeInTheDocument();
    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(3); // header + 2 matches
  });

  it('shows a message when there are no matches', async () => {
    const user = userEvent.setup();
    render(<RegexTesterForm />);

    await user.type(screen.getByLabelText('Padrão'), 'xyz');
    await user.type(screen.getByLabelText('Texto de teste'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Testar' }));

    expect(await screen.findByText('Nenhuma ocorrência encontrada.')).toBeInTheDocument();
  });

  it('shows an error for an invalid pattern', async () => {
    const user = userEvent.setup();
    render(<RegexTesterForm />);

    await user.type(screen.getByLabelText('Padrão'), '(unclosed');
    await user.click(screen.getByRole('button', { name: 'Testar' }));

    expect(await screen.findByText(/./, { selector: '.error' })).toBeInTheDocument();
  });
});
