import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { getLotteryResult } from '../../services/publicData';
import type { LotteryResult } from '../../utils/lottery';
import { LotteryForm } from './LotteryForm';

vi.mock('../../services/publicData', () => ({ getLotteryResult: vi.fn() }));
const getLotteryResultMock = vi.mocked(getLotteryResult);

const result: LotteryResult = {
  contest: 3099,
  date: '15/12/2026',
  draws: [
    {
      numbers: [28, 30, 33, 43, 51, 57],
      tiers: [
        { description: '6 acertos', winners: 1, prize: 15317036.35 },
        { description: '4 acertos', winners: 0, prize: 0 },
      ],
    },
  ],
  clovers: [],
  extra: null,
  accumulated: false,
  nextDate: '01/01/2027',
  nextEstimate: 1000000000,
};

describe('LotteryForm', () => {
  afterEach(() => {
    getLotteryResultMock.mockReset();
    localStorage.clear();
  });

  it('shows the latest draw and checks a ticket against it', async () => {
    getLotteryResultMock.mockResolvedValue(result);
    const user = userEvent.setup();
    render(<LotteryForm />);

    await user.click(screen.getByRole('button', { name: 'Ver resultado' }));

    expect(await screen.findByText(/Concurso 3099, de 15\/12\/2026/)).toBeInTheDocument();
    expect(getLotteryResultMock).toHaveBeenCalledWith('megasena', undefined);
    expect(screen.getByText('R$ 1.000.000.000,00')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Confira sua aposta'), '28 30 33 43 1 2');
    await user.click(screen.getByRole('button', { name: 'Conferir' }));
    expect(screen.getByRole('status')).toHaveTextContent('4 acertos. Essa quantidade de acertos é uma faixa premiada.');

    await user.clear(screen.getByLabelText('Confira sua aposta'));
    await user.type(screen.getByLabelText('Confira sua aposta'), '1 2 3');
    await user.click(screen.getByRole('button', { name: 'Conferir' }));
    expect(screen.getByRole('alert')).toHaveTextContent('de 6 a 20 dezenas');
  });

  it('looks up a specific draw and explains when it does not exist', async () => {
    getLotteryResultMock.mockRejectedValue(new Error('HTTP 500'));
    const user = userEvent.setup();
    render(<LotteryForm />);

    await user.type(screen.getByLabelText(/Concurso/), '99999');
    await user.click(screen.getByRole('button', { name: 'Ver resultado' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível trazer esse concurso');
    expect(getLotteryResultMock).toHaveBeenCalledWith('megasena', 99999);
  });

  it('refuses a draw that is not a number, without looking it up', async () => {
    const user = userEvent.setup();
    render(<LotteryForm />);

    await user.type(screen.getByLabelText(/Concurso/), '../x');
    await user.click(screen.getByRole('button', { name: 'Ver resultado' }));

    expect(screen.getByRole('alert')).toHaveTextContent('O concurso deve ser um número');
    expect(getLotteryResultMock).not.toHaveBeenCalled();
  });

  it('discards an answer that arrives after switching lotteries', async () => {
    let answer: (value: LotteryResult) => void = () => {};
    getLotteryResultMock.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    render(<LotteryForm />);

    await user.click(screen.getByRole('button', { name: 'Ver resultado' }));
    await user.selectOptions(screen.getByLabelText('Loteria'), 'quina');
    answer(result);

    await expect(screen.findByText(/Concurso 3099/, undefined, { timeout: 200 })).rejects.toThrow();
  });

  it('works in English, with unambiguous dates', async () => {
    localStorage.setItem('mil1:language', 'en');
    getLotteryResultMock.mockResolvedValue(result);
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <LotteryForm />
      </LanguageProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'See result' }));

    expect(await screen.findByText(/Draw 3099, on Dec 15, 2026/)).toBeInTheDocument();
    expect(screen.getByText('6 matches')).toBeInTheDocument();
  });
});
