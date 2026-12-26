import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
import userEvent from '@testing-library/user-event';
import { getCnpj } from '../../services/utilities';
import { CnpjLookupForm } from './CnpjLookupForm';

vi.mock('../../services/utilities', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/utilities')>();
  return { ...actual, getCnpj: vi.fn() };
});

const getCnpjMock = vi.mocked(getCnpj);

describe('CnpjLookupForm', () => {
  afterEach(() => {
    getCnpjMock.mockReset();
  });

  it('looks up a CNPJ and shows the company data', async () => {
    getCnpjMock.mockResolvedValue({
      cnpj: '00000000000191',
      razao_social: 'BANCO DO BRASIL SA',
      nome_fantasia: 'DIRECAO GERAL',
      descricao_situacao_cadastral: 'ATIVA',
      logradouro: 'SAUN QUADRA 5',
      numero: 'SN',
      bairro: 'ASA NORTE',
      municipio: 'BRASILIA',
      uf: 'DF',
      cep: '70040912',
      ddd_telefone_1: '6134939002',
      cnae_fiscal_descricao: 'Bancos múltiplos, com carteira comercial',
    });
    const user = userEvent.setup();
    render(<CnpjLookupForm />);

    await user.type(screen.getByLabelText('CNPJ'), '00000000000191');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('BANCO DO BRASIL SA')).toBeInTheDocument();
    expect(screen.getByText('ATIVA')).toBeInTheDocument();
    expect(getCnpjMock).toHaveBeenCalledWith('00000000000191');
  });

  it('shows the backend error message on failure', async () => {
    getCnpjMock.mockRejectedValue(new Error('CNPJ não encontrado.'));
    const user = userEvent.setup();
    render(<CnpjLookupForm />);

    await user.type(screen.getByLabelText('CNPJ'), '11111111111111');
    await user.click(screen.getByRole('button', { name: 'Consultar' }));

    expect(await screen.findByText('CNPJ não encontrado.')).toBeInTheDocument();
  });

  it('works in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    getCnpjMock.mockResolvedValue({
      cnpj: '1', razao_social: 'EMPRESA', nome_fantasia: '', descricao_situacao_cadastral: 'BAIXADA', logradouro: 'RUA A', numero: '1',
      bairro: 'CENTRO', municipio: 'CURITIBA', uf: 'PR', cep: '80000000', ddd_telefone_1: '4133334444', cnae_fiscal_descricao: 'Comércio',
    });
    render(
      <LanguageProvider>
        <CnpjLookupForm />
      </LanguageProvider>,
    );
    await userEvent.type(screen.getByLabelText('CNPJ'), '1');
    await userEvent.click(screen.getByRole('button', { name: 'Look up' }));
    expect(await screen.findByText('CLOSED')).toBeInTheDocument();
    expect(screen.getByText('Phone: 4133334444')).toBeInTheDocument();
    localStorage.clear();
  });
});
