import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '../../context/LanguageProvider';
import { getStateCities, getStateFigures } from '../../services/publicData';
import type { City } from '../../utils/stateData';
import { BrazilMapForm } from './BrazilMapForm';

vi.mock('../../services/publicData', () => ({ getStateCities: vi.fn(), getStateFigures: vi.fn() }));
const citiesMock = vi.mocked(getStateCities);
const figuresMock = vi.mocked(getStateFigures);

const cities: City[] = [
  { id: '1', name: 'Aracaju', population: 600000 },
  ...Array.from({ length: 11 }, (_, i) => ({ id: `x${i}`, name: `Cidade ${i}`, population: 100 - i })),
];
const figures = new Map([[28, { population: 2200000, populationYear: '2026', area: 22000, gdp: 60e9, gdpYear: '2023' }]]);

beforeEach(() => {
  citiesMock.mockReset().mockResolvedValue(cities);
  figuresMock.mockReset().mockResolvedValue(figures);
  localStorage.clear();
});

describe('BrazilMapForm', () => {
  it('shows the state clicked on the map, with its data and cities', async () => {
    const user = userEvent.setup();
    const { container } = render(<BrazilMapForm />);

    await user.click(container.querySelector('path[data-uf="SE"]')!);

    expect(await screen.findByText('2.200.000')).toBeInTheDocument();
    expect(screen.getByText('100 hab./km²')).toBeInTheDocument();
    expect(screen.getByText('População (2026)')).toBeInTheDocument();
    expect(screen.getByText(/60 bi$/)).toBeInTheDocument();
    expect(citiesMock).toHaveBeenCalledWith(28);
    expect(screen.getByLabelText(/escolha aqui/)).toHaveValue('SE');
    expect(screen.queryByText('Cidade 10')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mostrar todas' }));
    expect(screen.getByText('Cidade 10')).toBeInTheDocument();
  });

  it('searches among all cities, not only the visible ones', async () => {
    const user = userEvent.setup();
    render(<BrazilMapForm />);

    await user.selectOptions(screen.getByLabelText(/escolha aqui/), 'SE');
    await user.type(await screen.findByLabelText('Buscar cidade'), 'cidade 10');

    expect(screen.getByText('Cidade 10')).toBeInTheDocument();
    expect(screen.queryByText('Aracaju', { selector: 'td' })).not.toBeInTheDocument();
  });

  it('retries for real after a failure', async () => {
    figuresMock.mockRejectedValueOnce(new Error('HTTP 500'));
    const user = userEvent.setup();
    render(<BrazilMapForm />);

    await user.selectOptions(screen.getByLabelText(/escolha aqui/), 'SE');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível consultar o IBGE');

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('2.200.000')).toBeInTheDocument();
  });

  it('ignores the answer for a state that is no longer selected', async () => {
    let answer: (value: City[]) => void = () => {};
    citiesMock.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    render(<BrazilMapForm />);

    await user.selectOptions(screen.getByLabelText(/escolha aqui/), 'SP');
    await user.selectOptions(screen.getByLabelText(/escolha aqui/), 'SE');
    await screen.findByText('2.200.000');
    answer([{ id: '9', name: 'Campinas', population: 1 }]);

    await expect(screen.findByText('Campinas', undefined, { timeout: 200 })).rejects.toThrow();
  });

  it('works in English', async () => {
    localStorage.setItem('mil1:language', 'en');
    const user = userEvent.setup();
    render(
      <LanguageProvider>
        <BrazilMapForm />
      </LanguageProvider>,
    );

    await user.selectOptions(screen.getByLabelText(/choose it here/), 'SE');
    expect(await screen.findByText('2,200,000')).toBeInTheDocument();
    expect(screen.getByText('Northeast')).toBeInTheDocument();
  });
});
