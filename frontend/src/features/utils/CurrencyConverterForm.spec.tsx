import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getCurrencyConversion } from '../../services/utilities';
import { CurrencyConverterForm } from './CurrencyConverterForm';

vi.mock('../../services/utilities', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/utilities')>();
  return { ...actual, getCurrencyConversion: vi.fn() };
});

const getCurrencyConversionMock = vi.mocked(getCurrencyConversion);

describe('CurrencyConverterForm', () => {
  afterEach(() => {
    getCurrencyConversionMock.mockReset();
  });

  it('defaults to USD -> BRL, amount 1, and converts', async () => {
    getCurrencyConversionMock.mockResolvedValue({ amount: 1, base: 'USD', date: '2026-09-23', rates: { BRL: 5.1322 } });
    const user = userEvent.setup();
    render(<CurrencyConverterForm />);

    expect(screen.getByLabelText('Valor')).toHaveValue('1');
    expect(screen.getByLabelText('Moeda de origem')).toHaveValue('USD');
    expect(screen.getByLabelText('Moeda de destino')).toHaveValue('BRL');

    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(getCurrencyConversionMock).toHaveBeenCalledWith('USD', 'BRL', '1');
    expect(await screen.findByText('5,1322 BRL')).toBeInTheDocument();
    expect(screen.getByText('1 USD = 5,1322 BRL')).toBeInTheDocument();
  });

  it('swaps the two currencies when the swap button is clicked', async () => {
    const user = userEvent.setup();
    render(<CurrencyConverterForm />);

    await user.click(screen.getByRole('button', { name: 'Trocar moedas de lugar' }));

    expect(screen.getByLabelText('Moeda de origem')).toHaveValue('BRL');
    expect(screen.getByLabelText('Moeda de destino')).toHaveValue('USD');
  });

  it('shows the backend error message on failure', async () => {
    getCurrencyConversionMock.mockRejectedValue(new Error('Escolha duas moedas diferentes.'));
    const user = userEvent.setup();
    render(<CurrencyConverterForm />);

    await user.click(screen.getByRole('button', { name: 'Converter' }));

    expect(await screen.findByText('Escolha duas moedas diferentes.')).toBeInTheDocument();
  });
});
