import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getExpenses, getPoliticians, getVotes } from '../../services/congress';
import { DeputiesForm, SenatorsForm } from './CongressForm';

vi.mock('../../services/congress', () => ({ getPoliticians: vi.fn(), getExpenses: vi.fn(), getVotes: vi.fn() }));

const vote = { id: '1', date: '2026-12-16', bill: 'PL 1/2026', summary: 'Trata de x.', question: 'Destaque 1', result: 'Aprovado', vote: 'Não' };

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
  vi.mocked(getPoliticians).mockResolvedValue([
    { id: 1, name: 'Fulana Souza', party: 'ABC', state: 'PR', photo: 'https://x/1.jpg', page: 'https://x/1' },
    { id: 2, name: 'Beltrano Lima', party: 'XYZ', state: 'AC', photo: 'https://x/2.jpg', page: 'https://x/2' },
  ]);
  vi.mocked(getExpenses).mockResolvedValue({ year: 2026, quota: { total: 1500.5, items: [{ name: 'Telefonia', value: 1500.5 }] }, others: null });
  vi.mocked(getVotes).mockResolvedValue([vote, { ...vote, id: '2', vote: null }]);
});

it('searches, shows a deputy, and goes back', async () => {
  render(<DeputiesForm />);
  expect(await screen.findByText('Escreva um nome ou escolha um estado.')).toBeInTheDocument();
  expect(screen.queryByText('Fulana Souza')).not.toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Nome ou partido'), 'fulana');
  await userEvent.click(screen.getByRole('button', { name: /Fulana Souza/ }));

  expect(await screen.findByText('Telefonia')).toBeInTheDocument();
  expect(screen.getAllByText('R$ 1.500,50')).toHaveLength(2);
  expect(screen.queryByText('Fora da cota')).not.toBeInTheDocument();
  expect(screen.getByText('Não')).toBeInTheDocument();
  expect(screen.getByText('Sem voto registrado')).toBeInTheDocument();

  const year = new Date().getFullYear();
  await userEvent.selectOptions(screen.getByLabelText('Ano'), String(year - 1));
  expect(getExpenses).toHaveBeenLastCalledWith('deputies', 1, year - 1);
  expect(getVotes).toHaveBeenCalledTimes(1);

  await userEvent.click(screen.getByRole('button', { name: /Voltar/ }));
  expect(screen.getByLabelText('Nome ou partido')).toHaveValue('fulana');
});

it('keeps the votes when the expenses fail', async () => {
  vi.mocked(getExpenses).mockRejectedValueOnce(new Error('x'));
  render(<SenatorsForm />);
  await userEvent.selectOptions(await screen.findByLabelText('Estado'), 'AC');
  await userEvent.click(screen.getByRole('button', { name: /Beltrano/ }));
  expect(await screen.findAllByText('PL 1/2026')).toHaveLength(2);
  await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
  expect(await screen.findByText('Telefonia')).toBeInTheDocument();
});
