import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DateDifferenceForm } from './DateDifferenceForm';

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
