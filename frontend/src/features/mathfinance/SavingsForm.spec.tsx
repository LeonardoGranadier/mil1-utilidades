import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getRates } from '../../services/publicData';
import { SavingsForm } from './SavingsForm';

vi.mock('../../services/publicData', () => ({ getRates: vi.fn() }));
const ratesMock = vi.mocked(getRates);

beforeEach(() => {
  localStorage.clear();
  ratesMock.mockReset().mockResolvedValue({ cdi: { date: '2026-12-23', value: 13.65 }, savings: { date: '2026-12-23', value: 0.67 } });
});

async function type(label: string, value: string) {
  await userEvent.clear(screen.getByLabelText(label));
  await userEvent.type(screen.getByLabelText(label), value);
}
const compare = () => userEvent.click(screen.getByRole('button', { name: 'Comparar' }));

describe('SavingsForm', () => {
  it('compares both after tax and asks only for the rates', async () => {
    render(<SavingsForm />);
    await type('Valor (R$)', '1.000');
    await compare();
    expect(await screen.findByText('O CDB rende R$ 29,18 a mais')).toBeInTheDocument();
    expect(screen.getByText('R$ 1.112,61')).toBeInTheDocument();
    expect(screen.getByText('Imposto de renda do CDB (17,5% do rendimento)')).toBeInTheDocument();
    expect(ratesMock).toHaveBeenCalledWith(['cdi', 'savings']);
  });

  it('says when the savings account wins', async () => {
    render(<SavingsForm />);
    await type('Valor (R$)', '1000');
    await type('O CDB paga quanto do CDI? (%)', '50%');
    await compare();
    expect(await screen.findByText(/^A poupança rende/)).toBeInTheDocument();
  });

  it.each([
    ['Valor (R$)', '0', /maior que zero/],
    ['Prazo (meses)', '1,5', /1 a 360 meses/],
    ['O CDB paga quanto do CDI? (%)', '0', /1 a 300/],
  ])('refuses a bad value in "%s" without asking the Central Bank', async (label, value, message) => {
    render(<SavingsForm />);
    await type('Valor (R$)', '1000');
    await type(label, value);
    await compare();
    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(ratesMock).not.toHaveBeenCalled();
  });

  it('explains when a rate is missing', async () => {
    ratesMock.mockResolvedValue({ cdi: null, savings: { date: '2026-12-23', value: 0.67 } });
    render(<SavingsForm />);
    await type('Valor (R$)', '1000');
    await compare();
    expect(await screen.findByRole('alert')).toHaveTextContent('Banco Central');
  });
});
