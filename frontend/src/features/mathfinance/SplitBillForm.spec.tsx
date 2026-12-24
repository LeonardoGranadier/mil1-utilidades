import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SplitBillForm } from './SplitBillForm';

describe('SplitBillForm', () => {
  it('splits the bill, then charges less from who did not drink', async () => {
    const user = userEvent.setup();
    render(<SplitBillForm />);
    await user.type(screen.getByLabelText(/Total da conta/), '300');
    await user.clear(screen.getByLabelText('Quantas pessoas'));
    await user.type(screen.getByLabelText('Quantas pessoas'), '4');
    await user.click(screen.getByRole('button', { name: 'Dividir' }));
    expect(screen.getByText('R$ 82,50')).toBeInTheDocument();

    await user.click(screen.getByLabelText('Quem não bebeu paga menos'));
    expect(screen.getByRole('alert')).toHaveTextContent('valor da bebida');
    await user.type(screen.getByLabelText(/bebida alcoólica/), '100');
    await user.clear(screen.getByLabelText('Quantas pessoas beberam'));
    await user.type(screen.getByLabelText('Quantas pessoas beberam'), '2');
    expect(screen.getByText('R$ 110,00')).toBeInTheDocument();
    expect(screen.getByText('R$ 55,00')).toBeInTheDocument();
  });
});
