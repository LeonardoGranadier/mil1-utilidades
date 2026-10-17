import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AgeCalculatorForm } from './AgeCalculatorForm';
import { LanguageProvider } from '../../context/LanguageProvider';

describe('AgeCalculatorForm', () => {
  it('computes age and days to next birthday against a given reference date', async () => {
    const user = userEvent.setup();
    render(<AgeCalculatorForm />);

    fireEvent.change(screen.getByLabelText('Data de nascimento'), { target: { value: '1990-06-15' } });
    fireEvent.change(screen.getByLabelText(/Calcular em relação a/), { target: { value: '2024-06-15' } });
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('34 ano(s), 0 mês(es) e 0 dia(s)')).toBeInTheDocument();
    expect(screen.getByText('Faltam 365 dia(s) para o próximo aniversário.')).toBeInTheDocument();
  });

  it('disables the button until a birth date is filled', () => {
    render(<AgeCalculatorForm />);
    expect(screen.getByRole('button', { name: 'Calcular' })).toBeDisabled();
  });

  it('shows an error for a birth date in the future', async () => {
    const user = userEvent.setup();
    render(<AgeCalculatorForm />);

    fireEvent.change(screen.getByLabelText('Data de nascimento'), { target: { value: '2999-01-01' } });
    fireEvent.change(screen.getByLabelText(/Calcular em relação a/), { target: { value: '2024-01-01' } });
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('A data de nascimento não pode ser no futuro.')).toBeInTheDocument();
  });
});

describe('AgeCalculatorForm (EN)', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows labels, the result and the error in English', async () => {
    const user = userEvent.setup();
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <AgeCalculatorForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Age calculator' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1990-06-15' } });
    fireEvent.change(screen.getByLabelText(/Calculate as of/), { target: { value: '2024-06-15' } });
    await user.click(screen.getByRole('button', { name: 'Calculate' }));

    expect(await screen.findByText('34 year(s), 0 month(s) and 0 day(s)')).toBeInTheDocument();
    expect(screen.getByText('365 day(s) until the next birthday.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '2999-01-01' } });
    await user.click(screen.getByRole('button', { name: 'Calculate' }));
    expect(await screen.findByText('The date of birth cannot be in the future.')).toBeInTheDocument();
  });
});
