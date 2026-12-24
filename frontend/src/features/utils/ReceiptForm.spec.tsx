import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { downloadBlob } from '../../utils/downloadBlob';
import { ReceiptForm } from './ReceiptForm';

vi.mock('../../utils/downloadBlob', () => ({ downloadBlob: vi.fn() }));

async function fill(values: Record<string, string>) {
  const user = userEvent.setup();
  render(<ReceiptForm />);
  for (const [label, value] of Object.entries(values)) await user.type(screen.getByLabelText(label), value);
  await user.click(screen.getByRole('button', { name: 'Gerar recibo' }));
  return user;
}

const VALID = { 'Valor recebido (R$)': '1.250,50', 'Quem pagou': 'João', 'Referente a': 'pintura', 'Quem recebeu (assina o recibo)': 'Ana' };

describe('ReceiptForm', () => {
  it('creates the PDF and drops it when a field changes', async () => {
    const user = await fill(VALID);
    expect(await screen.findByText(/Recebi de João, a quantia de R\$ 1\.250,50 \(mil duzentos e cinquenta reais/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Baixar PDF' }));
    expect(downloadBlob).toHaveBeenCalledWith(expect.any(Blob), 'recibo.pdf');
    await user.type(screen.getByLabelText('Quem pagou'), ' Silva');
    expect(screen.queryByRole('button', { name: 'Baixar PDF' })).not.toBeInTheDocument();
  });

  it.each([
    [{ ...VALID, 'Valor recebido (R$)': '10,505' }, /valor maior que zero/],
    [{ 'Valor recebido (R$)': '10' }, /Preencha quem pagou/],
    [{ ...VALID, 'CPF ou CNPJ de quem pagou (opcional)': '111.111.111-11' }, /Confira o CPF/],
    [{ ...VALID, 'Cidade (opcional)': 'Rio 🎉' }, /não aceita emoji/],
  ])('explains what is wrong: %o', async (values, message) => {
    await fill(values);
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });
});
