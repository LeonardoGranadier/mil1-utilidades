import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getCountryFigures, getPlaceFigures, getStateCities } from '../../services/publicData';
import type { CountryFigures } from '../../utils/countryFigures';
import { ComparePlacesForm } from './ComparePlacesForm';

vi.mock('../../services/publicData', () => ({ getCountryFigures: vi.fn(), getPlaceFigures: vi.fn(), getStateCities: vi.fn() }));
const countryMock = vi.mocked(getCountryFigures);
const placeMock = vi.mocked(getPlaceFigures);
const citiesMock = vi.mocked(getStateCities);

const people = (value: number): CountryFigures => ({ population: { value, year: '2025' } });
const POPULATION: Record<string, number> = { BR: 200_000_000, AR: 50_000_000, JP: 100_000_000 };

beforeEach(() => {
  localStorage.clear();
  countryMock.mockReset().mockImplementation(async (code) => people(POPULATION[code] ?? 1));
  placeMock.mockReset().mockImplementation(async (places) => {
    const id = Number(/\[(\d+)\]/.exec(places)![1]);
    return new Map([[id, { population: id, populationYear: '2026', area: 10, gdp: 1e9, gdpYear: '2023' }]]);
  });
  citiesMock.mockReset().mockImplementation(async (state) => [
    { id: `${state}2`, name: `Maior de ${state}`, population: 9 },
    { id: `${state}1`, name: `Aldeia de ${state}`, population: 1 },
  ]);
});

describe('ComparePlacesForm', () => {
  it('opens comparing two countries and follows a change', async () => {
    const user = userEvent.setup();
    render(<ComparePlacesForm />);
    expect(await screen.findByRole('row', { name: /População 200\.000\.000.*4 vezes o outro.*50\.000\.000/ })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('País 2'), 'Japão');
    expect(await screen.findByRole('row', { name: /200\.000\.000.*2 vezes o outro.*100\.000\.000/ })).toBeInTheDocument();
    expect(countryMock).toHaveBeenCalledTimes(3);
  });

  it('compares cities, starting from the most populous one', async () => {
    const user = userEvent.setup();
    render(<ComparePlacesForm />);
    await user.selectOptions(screen.getByLabelText('Comparar'), 'Cidades do Brasil');

    expect(await screen.findByRole('columnheader', { name: 'Maior de 35' })).toBeInTheDocument();
    await vi.waitFor(() => expect(placeMock).toHaveBeenCalledWith('N6[352]'));

    await user.selectOptions(screen.getByLabelText('Cidade 1'), 'Aldeia de 35');
    expect(await screen.findByRole('columnheader', { name: 'Aldeia de 35' })).toBeInTheDocument();
    expect(placeMock).toHaveBeenLastCalledWith('N6[351]');
  });

  it('adds up to four places and removes any of them', async () => {
    const user = userEvent.setup();
    render(<ComparePlacesForm />);
    await screen.findByRole('row', { name: /4 vezes o outro/ });
    expect(screen.queryByRole('button', { name: /Remover/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Adicionar lugar/ }));
    await user.click(screen.getByRole('button', { name: /Adicionar lugar/ }));
    expect(screen.queryByRole('button', { name: /Adicionar lugar/ })).not.toBeInTheDocument();
    expect(screen.getByLabelText('País 3')).toHaveValue('PT');
    await user.selectOptions(screen.getByLabelText('País 4'), 'Japão');
    expect(await screen.findByRole('row', { name: /200\.000\.000.*vezes o menor.*100\.000\.000/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remover País 1' }));
    expect(screen.queryByRole('columnheader', { name: 'Brasil' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('País 3')).toHaveValue('JP');

    // A vaga nova não repete um país que já está na tela.
    await user.click(screen.getByRole('button', { name: /Adicionar lugar/ }));
    expect(screen.getByLabelText('País 4')).toHaveValue('BR');
  });

  it('keeps one side when the other fails, and retries only the failed one', async () => {
    countryMock.mockImplementationOnce(async () => people(200_000_000)).mockRejectedValueOnce(new Error('HTTP 502'));
    const user = userEvent.setup();
    render(<ComparePlacesForm />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /200\.000\.000/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('row', { name: /50\.000\.000/ })).toBeInTheDocument();
    expect(countryMock.mock.calls.map(([code]) => code)).toEqual(['BR', 'AR', 'AR']);
  });

  it('never shows the answer for a place that is no longer selected', async () => {
    let answer: (value: CountryFigures) => void = () => {};
    countryMock.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    render(<ComparePlacesForm />);
    await user.selectOptions(screen.getByLabelText('País 1'), 'Japão');
    await screen.findByRole('row', { name: /100\.000\.000/ });
    answer(people(777));
    await expect(screen.findByText('777', undefined, { timeout: 200 })).rejects.toThrow();
  });
});
