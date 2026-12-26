import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getCityIndicators, getCityOutline, getPlaceFigures } from '../../services/publicData';
import { CityProfileForm } from './CityProfileForm';

vi.mock('../../services/publicData', () => ({ getCityIndicators: vi.fn(), getCityOutline: vi.fn(), getPlaceFigures: vi.fn() }));
const figuresMock = vi.mocked(getPlaceFigures);
const indicatorsMock = vi.mocked(getCityIndicators);
const outlineMock = vi.mocked(getCityOutline);

beforeEach(() => {
  localStorage.clear();
  figuresMock.mockReset().mockImplementation(async (places) => {
    const id = Number(/\[(\d+)\]/.exec(places)![1]);
    return new Map([[id, { population: 1_200_000, populationYear: '2026', area: 800, gdp: 7e10, gdpYear: '2023' }]]);
  });
  indicatorsMock.mockReset().mockResolvedValue({ figures: { wage: { value: 3.6, year: '2024' } }, demonym: 'campineiro' });
  outlineMock.mockReset().mockResolvedValue({ path: 'M0 0L1 1Z', viewBox: '0 0 1 1' });
});

describe('CityProfileForm', () => {
  it('finds a city by name and shows its numbers with the year', async () => {
    const user = userEvent.setup();
    render(<CityProfileForm />);
    expect(figuresMock).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Cidade ou código do IBGE'), 'campinas');
    await user.click(screen.getByRole('button', { name: 'Campinas (SP)' }));

    expect(await screen.findByText('1.200.000')).toBeInTheDocument();
    expect(screen.getByText('População (2026)')).toBeInTheDocument();
    expect(screen.getByText('1.500 hab./km²')).toBeInTheDocument();
    expect(await screen.findByText('3,6 salários mínimos')).toBeInTheDocument();
    expect(screen.getByText('campineiro')).toBeInTheDocument();
    expect(await screen.findByRole('img', { name: 'Contorno de Campinas' })).toBeInTheDocument();
    expect(screen.getAllByText('sem dado').length).toBeGreaterThan(0);
  });

  it('opens the first result on Enter, by IBGE code', async () => {
    const user = userEvent.setup();
    render(<CityProfileForm />);
    await user.type(screen.getByLabelText('Cidade ou código do IBGE'), '4106902{Enter}');
    expect(await screen.findByRole('heading', { name: 'Curitiba (PR)' })).toBeInTheDocument();
    expect(figuresMock).toHaveBeenCalledWith('N6[4106902]');
  });

  it('keeps what worked when one query fails, and retries only that one', async () => {
    indicatorsMock.mockRejectedValueOnce(new Error('HTTP 503'));
    outlineMock.mockRejectedValue(new Error('HTTP 500'));
    const user = userEvent.setup();
    render(<CityProfileForm />);
    await user.type(screen.getByLabelText('Cidade ou código do IBGE'), 'curitiba{Enter}');

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('1.200.000')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('campineiro')).toBeInTheDocument();
    expect(figuresMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('says when no city matches', async () => {
    const user = userEvent.setup();
    render(<CityProfileForm />);
    await user.type(screen.getByLabelText('Cidade ou código do IBGE'), 'xyzxyz');
    expect(screen.getByText('Nenhuma cidade encontrada.')).toBeInTheDocument();
  });
});
