import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { getIndexSeries } from '../../services/publicData';
import { InflationForm } from './InflationForm';

vi.mock('../../services/publicData', () => ({ getIndexSeries: vi.fn() }));
const getIndexSeriesMock = vi.mocked(getIndexSeries);

const year = new Date().getFullYear() - 10;
const series = [
  { month: `${year}-01`, rate: 10 },
  { month: `${year}-02`, rate: 10 },
];

describe('InflationForm', () => {
  afterEach(() => {
    getIndexSeriesMock.mockReset();
    localStorage.clear();
  });

  it('corrects a value typed in the Brazilian format', async () => {
    getIndexSeriesMock.mockResolvedValue(series);
    const user = userEvent.setup();
    render(<InflationForm />);

    await user.type(screen.getByLabelText('Valor (R$)'), '1.000,00');
    await user.click(screen.getByRole('button', { name: 'Corrigir valor' }));

    expect(await screen.findByText('R$ 1.210,00')).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`em janeiro de ${year} equivalem, em fevereiro de ${year}`))).toBeInTheDocument();
    expect(getIndexSeriesMock).toHaveBeenCalledWith('ipca');
  });

  it('refuses an invalid amount without looking anything up', async () => {
    const user = userEvent.setup();
    render(<InflationForm />);

    await user.type(screen.getByLabelText('Valor (R$)'), '-5');
    await user.click(screen.getByRole('button', { name: 'Corrigir valor' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Digite um valor maior que zero.');
    expect(getIndexSeriesMock).not.toHaveBeenCalled();
  });

  it('offers only months from July on in 1994', async () => {
    const user = userEvent.setup();
    render(<InflationForm />);

    await user.selectOptions(screen.getByLabelText('Ano'), '1994');

    expect(screen.getByLabelText('Mês')).toHaveValue('07');
    expect(screen.queryByRole('option', { name: 'junho' })).not.toBeInTheDocument();
  });

  it('explains when the month has no index yet, and when the source is down', async () => {
    getIndexSeriesMock.mockResolvedValueOnce(series).mockRejectedValueOnce(new Error('HTTP 500'));
    const user = userEvent.setup();
    render(<InflationForm />);

    await user.type(screen.getByLabelText('Valor (R$)'), '100');
    await user.selectOptions(screen.getByLabelText('Mês'), '03');
    await user.click(screen.getByRole('button', { name: 'Corrigir valor' }));
    expect(await screen.findByText(/Ainda não há índice/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Corrigir valor' }));
    expect(await screen.findByText(/Não foi possível consultar o Banco Central/)).toBeInTheDocument();
  });

  it('works in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    getIndexSeriesMock.mockResolvedValue(series);
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <InflationForm />
      </LanguageProvider>,
    );

    await user.type(screen.getByLabelText('Amount (R$)'), '1000');
    await user.click(screen.getByRole('button', { name: 'Adjust amount' }));

    expect(await screen.findByText('R$1,210.00')).toBeInTheDocument();
  });
});
