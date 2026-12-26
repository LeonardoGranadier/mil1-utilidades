import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createQuiz } from '../../utils/stateQuiz';
import { StateQuizForm } from './StateQuizForm';

vi.mock('../../utils/stateQuiz', () => ({ createQuiz: vi.fn() }));

beforeEach(() => {
  vi.mocked(createQuiz).mockReturnValue([
    { answer: 'SE', options: ['SP', 'SE', 'BA', 'AL'] },
    { answer: 'SP', options: ['SP', 'RJ', 'MG', 'PR'] },
  ]);
});

describe('StateQuizForm', () => {
  it('plays a whole game: one right, one wrong, result and restart', async () => {
    const user = userEvent.setup();
    render(<StateQuizForm />);
    expect(screen.getByText('Rodada 1 de 2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sergipe' }));
    expect(screen.getByRole('status')).toHaveTextContent('Acertou!É Sergipe. Capital: Aracaju. Região: Nordeste.');
    expect(screen.getByRole('button', { name: 'Próxima' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    await user.click(screen.getByRole('button', { name: 'Paraná' }));
    expect(screen.getByRole('status')).toHaveTextContent('Não foi dessa vez.É São Paulo.');

    await user.click(screen.getByRole('button', { name: 'Ver resultado' }));
    expect(screen.getByText('Você acertou 1 de 2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Jogar de novo' }));
    expect(screen.getByText('Rodada 1 de 2')).toBeInTheDocument();
    expect(screen.getByText('0 acertos')).toBeInTheDocument();
  });

  it('does not accept a second answer, nor reveal the state before answering', async () => {
    const user = userEvent.setup();
    const { container } = render(<StateQuizForm />);
    expect(container.querySelector('svg')).toHaveAccessibleName('Contorno de um estado do Brasil');
    expect(container.querySelector('svg')?.outerHTML).not.toMatch(/Sergipe|"SE"/);

    await user.click(screen.getByRole('button', { name: 'Bahia' }));

    within(screen.getByRole('group', { name: 'Opções' }))
      .getAllByRole('button')
      .forEach((button) => expect(button).toBeDisabled());
  });
});
