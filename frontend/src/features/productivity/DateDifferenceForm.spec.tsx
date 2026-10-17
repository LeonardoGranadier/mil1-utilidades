import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DateDifferenceForm } from './DateDifferenceForm';
import { LanguageProvider } from '../../context/LanguageProvider';

describe('DateDifferenceForm', () => {
  it('computes the year/month/day breakdown and total days', async () => {
    const user = userEvent.setup();
    render(<DateDifferenceForm />);

    fireEvent.change(screen.getByLabelText('Data inicial'), { target: { value: '2020-01-01' } });
    fireEvent.change(screen.getByLabelText('Data final'), { target: { value: '2024-03-15' } });
    await user.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('4 ano(s), 2 mês(es) e 14 dia(s)')).toBeInTheDocument();
  });

  it('disables the button until both dates are filled', () => {
    render(<DateDifferenceForm />);
    expect(screen.getByRole('button', { name: 'Calcular' })).toBeDisabled();
  });

  // Um <input type="date"> nativo já rejeita uma data de calendário
  // inválida (ex.: 30/fev) sozinho — não dá pra chegar num "Datas
  // inválidas." através da UI de verdade; esse caminho de erro (defesa em
  // profundidade) é testado direto em dateDifference.spec.ts.
});

describe('DateDifferenceForm (EN)', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows labels and the result in English', async () => {
    const user = userEvent.setup();
    localStorage.setItem('mil1:language', 'en');
    render(
      <LanguageProvider>
        <DateDifferenceForm />
      </LanguageProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Date difference' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2020-01-01' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2024-03-15' } });
    await user.click(screen.getByRole('button', { name: 'Calculate' }));

    expect(await screen.findByText('4 year(s), 2 month(s) and 14 day(s)')).toBeInTheDocument();
    expect(screen.getByText('Total: 1535 calendar days')).toBeInTheDocument();
  });
});
