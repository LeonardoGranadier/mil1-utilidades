import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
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

  it.each([
    ['49,90', '49.9'],
    ['1.000', '1000'],
    ['1.234,56', '1234.56'],
  ])('reads %s as Brazilians write it', async (typed, sent) => {
    getCurrencyConversionMock.mockResolvedValue({ amount: 1, base: 'USD', date: '2026-12-24', rates: { BRL: 5 } });
    render(<CurrencyConverterForm />);
    await userEvent.clear(screen.getByLabelText('Valor'));
    await userEvent.type(screen.getByLabelText('Valor'), typed);
    await userEvent.click(screen.getByRole('button', { name: 'Converter' }));
    expect(getCurrencyConversionMock).toHaveBeenCalledWith('USD', 'BRL', sent);
  });

  it('refuses zero without calling the server', async () => {
    render(<CurrencyConverterForm />);
    await userEvent.clear(screen.getByLabelText('Valor'));
    await userEvent.type(screen.getByLabelText('Valor'), '0');
    await userEvent.click(screen.getByRole('button', { name: 'Converter' }));
    expect(screen.getByText('Digite um valor maior que zero.')).toBeInTheDocument();
    expect(getCurrencyConversionMock).not.toHaveBeenCalled();
  });

  it('works in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    getCurrencyConversionMock.mockResolvedValue({ amount: 1000, base: 'USD', date: '2026-12-24', rates: { BRL: 5649 } });
    render(
      <LanguageProvider>
        <CurrencyConverterForm />
      </LanguageProvider>,
    );
    await userEvent.clear(screen.getByLabelText('Amount'));
    await userEvent.type(screen.getByLabelText('Amount'), '1,000');
    await userEvent.click(screen.getByRole('button', { name: 'Convert' }));
    expect(getCurrencyConversionMock).toHaveBeenCalledWith('USD', 'BRL', '1000');
    expect(await screen.findByText('5,649.00 BRL')).toBeInTheDocument();
    expect(screen.getAllByRole('option', { name: 'USD — US Dollar' })).toHaveLength(2);
    localStorage.clear();
  });
});
