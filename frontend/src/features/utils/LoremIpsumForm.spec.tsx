import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoremIpsumForm } from './LoremIpsumForm';

describe('LoremIpsumForm', () => {
  it('generates 3 paragraphs by default', async () => {
    const user = userEvent.setup();
    render(<LoremIpsumForm />);

    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    const textarea = (await screen.findAllByRole('textbox')).find((el) => el.tagName === 'TEXTAREA') as HTMLTextAreaElement;
    expect(textarea.value.split('\n\n')).toHaveLength(3);
  });

  it('generates the requested number of words when switched to that unit', async () => {
    const user = userEvent.setup();
    render(<LoremIpsumForm />);

    await user.selectOptions(screen.getByLabelText('Unidade'), 'words');
    await user.clear(screen.getByLabelText('Quantidade'));
    await user.type(screen.getByLabelText('Quantidade'), '15');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    const textarea = screen.getAllByRole('textbox').find((el) => el.tagName === 'TEXTAREA') as HTMLTextAreaElement;
    expect(textarea.value.split(' ')).toHaveLength(15);
  });

  it('shows an error for an invalid quantity', async () => {
    const user = userEvent.setup();
    render(<LoremIpsumForm />);

    await user.clear(screen.getByLabelText('Quantidade'));
    await user.type(screen.getByLabelText('Quantidade'), '0');
    await user.click(screen.getByRole('button', { name: 'Gerar' }));

    expect(await screen.findByText('A quantidade deve ser um número inteiro entre 1 e 200.')).toBeInTheDocument();
  });
});
