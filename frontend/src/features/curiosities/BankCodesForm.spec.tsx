import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getBanks } from '../../services/publicData';
import { BankCodesForm } from './BankCodesForm';

vi.mock('../../services/publicData', () => ({ getBanks: vi.fn() }));

it('lists the best known banks, then searches without new requests', async () => {
  localStorage.clear();
  vi.mocked(getBanks).mockResolvedValue([
    { code: '001', ispb: '00000000', name: 'Banco do Brasil S.A.' },
    { code: '260', ispb: '18236120', name: 'NU PAGAMENTOS S.A.' },
  ]);
  render(<BankCodesForm />);
  expect(await screen.findByText('Mais conhecidos')).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Nome ou número do banco'), 'nubank');
  expect(screen.getByText('1 banco encontrado')).toBeInTheDocument();
  expect(screen.getByText('260')).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Nome ou número do banco'), 'zzz');
  expect(screen.getByText(/^Nenhum banco/)).toBeInTheDocument();
  expect(getBanks).toHaveBeenCalledTimes(1);
});
