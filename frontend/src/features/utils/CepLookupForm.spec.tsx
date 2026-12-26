import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
import userEvent from '@testing-library/user-event';
import { getCep } from '../../services/utilities';
import { CepLookupForm } from './CepLookupForm';

vi.mock('../../services/utilities', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/utilities')>();
  return { ...actual, getCep: vi.fn() };
});

const getCepMock = vi.mocked(getCep);

describe('CepLookupForm', () => {
  afterEach(() => {
    getCepMock.mockReset();
  });

  it('looks up a CEP and shows the address', async () => {
    getCepMock.mockResolvedValue({
      cep: '01310100',
      state: 'SP',
      city: 'São Paulo',
      neighborhood: 'Bela Vista',
      street: 'Avenida Paulista',
    });
    const user = userEvent.setup();
    render(<CepLookupForm />);

    await user.type(screen.getByLabelText('CEP'), '01310100');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('Avenida Paulista, Bela Vista')).toBeInTheDocument();
    expect(screen.getByText('São Paulo - SP')).toBeInTheDocument();
    expect(getCepMock).toHaveBeenCalledWith('01310100');
  });

  it('shows the backend error message on failure', async () => {
    getCepMock.mockRejectedValue(new Error('CEP não encontrado.'));
    const user = userEvent.setup();
    render(<CepLookupForm />);

    await user.type(screen.getByLabelText('CEP'), '00000000');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('CEP não encontrado.')).toBeInTheDocument();
  });

  it('works in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    getCepMock.mockResolvedValue({ cep: '18170000', state: 'SP', city: 'Piedade', neighborhood: '', street: '' });
    render(
      <LanguageProvider>
        <CepLookupForm />
      </LanguageProvider>,
    );
    await userEvent.type(screen.getByLabelText('CEP'), '18170000');
    await userEvent.click(screen.getByRole('button', { name: 'Look up' }));
    expect(await screen.findByText('Piedade - SP')).toBeInTheDocument();
    expect(screen.queryByText(',')).not.toBeInTheDocument();
    localStorage.clear();
  });
});
