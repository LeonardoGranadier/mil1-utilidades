import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getProduct } from '../../services/publicData';
import { decodeQrFromFile } from '../../utils/decodeQrCode';
import { NutritionForm } from './NutritionForm';

vi.mock('../../services/publicData', () => ({ getProduct: vi.fn() }));
vi.mock('../../utils/decodeQrCode', () => ({ decodeQrFromFile: vi.fn() }));
const productMock = vi.mocked(getProduct);
const decodeMock = vi.mocked(decodeQrFromFile);

beforeEach(() => {
  localStorage.clear();
  decodeMock.mockReset();
  productMock.mockReset().mockResolvedValue({
    name: 'Leite condensado', brand: 'Marca', quantity: '395 g', image: null, nutrients: { calories: 325, sodium: 0.094, fat: 8 },
    nova: 4, ingredients: 'Leite e açúcar.', allergens: ['milk', 'something-new'], updated: null,
  });
});

const type = (text: string) => userEvent.type(screen.getByLabelText('Código de barras'), `${text}{Enter}`);
const photo = () => userEvent.upload(screen.getByLabelText(/foto do código/), new File(['x'], 'x.png', { type: 'image/png' }));

describe('NutritionForm', () => {
  it('shows the facts of a product', async () => {
    render(<NutritionForm />);
    await type('7891000100103');
    expect(await screen.findByText('Leite condensado')).toBeInTheDocument();
    expect(screen.getByText('325 kcal')).toBeInTheDocument();
    expect(screen.getByText('94 mg')).toBeInTheDocument();
    expect(screen.getByText('4, ultraprocessado')).toBeInTheDocument();
    expect(screen.getByText('leite, something new')).toBeInTheDocument();
  });

  it('does not look up a mistyped code', async () => {
    render(<NutritionForm />);
    await type('7891000100104');
    expect(screen.getByRole('alert')).toHaveTextContent('não é válido');
    expect(productMock).not.toHaveBeenCalled();
  });

  it('reads the code from a photo, and explains when it cannot', async () => {
    decodeMock.mockResolvedValueOnce(null).mockResolvedValueOnce({ text: '7891000100103', format: 'EAN13' });
    render(<NutritionForm />);
    await photo();
    expect(await screen.findByRole('alert')).toHaveTextContent('Não achei um código');
    await photo();
    expect(await screen.findByText('Leite condensado')).toBeInTheDocument();
    expect(productMock).toHaveBeenCalledWith('7891000100103');
  });

  it('says when the product is not registered', async () => {
    productMock.mockResolvedValue('unknown');
    render(<NutritionForm />);
    await type('7891000100103');
    expect(await screen.findByText(/ainda não está/)).toBeInTheDocument();
  });
});
