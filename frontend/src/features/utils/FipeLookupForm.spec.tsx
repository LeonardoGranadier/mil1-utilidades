import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '../../context/LanguageProvider';
import userEvent from '@testing-library/user-event';
import { getFipeAnos, getFipeDetalhes, getFipeMarcas, getFipeModelos } from '../../services/utilities';
import { FipeLookupForm } from './FipeLookupForm';

vi.mock('../../services/utilities', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/utilities')>();
  return {
    ...actual,
    getFipeMarcas: vi.fn(),
    getFipeModelos: vi.fn(),
    getFipeAnos: vi.fn(),
    getFipeDetalhes: vi.fn(),
  };
});

const getFipeMarcasMock = vi.mocked(getFipeMarcas);
const getFipeModelosMock = vi.mocked(getFipeModelos);
const getFipeAnosMock = vi.mocked(getFipeAnos);
const getFipeDetalhesMock = vi.mocked(getFipeDetalhes);

describe('FipeLookupForm', () => {
  afterEach(() => {
    getFipeMarcasMock.mockReset();
    getFipeModelosMock.mockReset();
    getFipeAnosMock.mockReset();
    getFipeDetalhesMock.mockReset();
  });

  it('loads marcas on mount (tipo "carros" by default), then cascades modelo -> ano -> preço as each is chosen', async () => {
    getFipeMarcasMock.mockResolvedValue([{ nome: 'Audi', valor: '6' }]);
    getFipeModelosMock.mockResolvedValue([{ modelo: 'A1 2.0 TFSI', valor: '6293' }]);
    getFipeAnosMock.mockResolvedValue([{ nome: '2013 Gasolina', valor: '2013-1' }]);
    getFipeDetalhesMock.mockResolvedValue({
      valor: 'R$ 118.233,00',
      marca: 'Audi',
      modelo: 'A1 2.0 TFSI',
      anoModelo: 2013,
      combustivel: 'Gasolina',
      codigoFipe: '008177-9',
      mesReferencia: 'setembro de 2026',
    });
    const user = userEvent.setup();
    render(<FipeLookupForm />);

    expect(await screen.findByRole('option', { name: 'Audi' })).toBeInTheDocument();
    expect(getFipeMarcasMock).toHaveBeenCalledWith('carros');

    await user.selectOptions(screen.getByLabelText('Marca'), 'Audi');
    expect(getFipeModelosMock).toHaveBeenCalledWith('carros', '6');
    expect(await screen.findByRole('option', { name: 'A1 2.0 TFSI' })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Modelo'), 'A1 2.0 TFSI');
    expect(getFipeAnosMock).toHaveBeenCalledWith('carros', '6', '6293');
    expect(await screen.findByRole('option', { name: '2013 Gasolina' })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Ano'), '2013 Gasolina');
    await user.click(screen.getByRole('button', { name: 'Consultar preço' }));

    expect(getFipeDetalhesMock).toHaveBeenCalledWith('carros', '6', '6293', '2013-1');
    expect(await screen.findByText('R$ 118.233,00')).toBeInTheDocument();
    expect(screen.getByText('Audi A1 2.0 TFSI')).toBeInTheDocument();
  });

  it('the "Consultar preço" button stays disabled until marca, modelo and ano are all chosen', async () => {
    getFipeMarcasMock.mockResolvedValue([{ nome: 'Audi', valor: '6' }]);
    render(<FipeLookupForm />);

    await screen.findByRole('option', { name: 'Audi' });
    expect(screen.getByRole('button', { name: 'Consultar preço' })).toBeDisabled();
  });

  it('re-fetches marcas (and resets the chain) when the vehicle type changes', async () => {
    getFipeMarcasMock.mockResolvedValueOnce([{ nome: 'Audi', valor: '6' }]);
    getFipeMarcasMock.mockResolvedValueOnce([{ nome: 'Honda', valor: '99' }]);
    const user = userEvent.setup();
    render(<FipeLookupForm />);

    await screen.findByRole('option', { name: 'Audi' });

    await user.selectOptions(screen.getByLabelText('Tipo de veículo'), 'Moto');

    expect(getFipeMarcasMock).toHaveBeenLastCalledWith('motos');
    expect(await screen.findByRole('option', { name: 'Honda' })).toBeInTheDocument();
  });

  it('works in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    getFipeMarcasMock.mockResolvedValue([{ nome: 'Audi', valor: '6' }]);
    getFipeModelosMock.mockResolvedValue([{ modelo: 'A1', valor: '1' }]);
    getFipeAnosMock.mockResolvedValue([{ nome: '32000 Gasolina', valor: '32000-1' }]);
    getFipeDetalhesMock.mockResolvedValue({ valor: 'R$ 118.233,00', marca: 'Audi', modelo: 'A1', anoModelo: 32000, combustivel: 'Gasolina', codigoFipe: '1', mesReferencia: 'dezembro de 2026' });
    render(
      <LanguageProvider>
        <FipeLookupForm />
      </LanguageProvider>,
    );
    await screen.findByRole('option', { name: 'Audi' });
    await userEvent.selectOptions(screen.getByLabelText('Make'), 'Audi');
    await screen.findByRole('option', { name: 'A1' });
    await userEvent.selectOptions(screen.getByLabelText('Model'), 'A1');
    await screen.findByRole('option', { name: 'Brand new Gasoline' });
    await userEvent.selectOptions(screen.getByLabelText('Year'), 'Brand new Gasoline');
    await userEvent.click(screen.getByRole('button', { name: 'Look up price' }));
    expect(await screen.findByText('R$118,233.00')).toBeInTheDocument();
    expect(screen.getByText('Brand new · Gasoline')).toBeInTheDocument();
    expect(screen.getByText('Reference month: December 2026')).toBeInTheDocument();
    localStorage.clear();
  });
});
