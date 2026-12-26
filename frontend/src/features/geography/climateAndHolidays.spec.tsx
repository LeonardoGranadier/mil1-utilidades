import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getClimate, getElevation, getHolidayCountries, getPastDay, getWorldHolidays } from '../../services/publicData';
import { CompareClimateForm } from './CompareClimateForm';
import { ElevationForm } from './ElevationForm';
import { PastWeatherForm } from './PastWeatherForm';
import { WorldHolidaysForm } from './WorldHolidaysForm';

vi.mock('../../services/publicData', () => ({
  getClimate: vi.fn(), getElevation: vi.fn(), getHolidayCountries: vi.fn(), getPastDay: vi.fn(), getWorldHolidays: vi.fn(),
}));

beforeEach(() => {
  localStorage.clear();
  vi.mocked(getClimate).mockReset();
  vi.mocked(getElevation).mockReset();
  vi.mocked(getPastDay).mockReset();
  vi.mocked(getWorldHolidays).mockReset();
  vi.mocked(getHolidayCountries).mockReset().mockResolvedValue(['US', 'PT', 'AX']);
});

it('compares two cities month by month', async () => {
  const months = (max: number) => Array.from({ length: 12 }, (_, index) => ({ max: max - index, min: 10 + index, rain: 100, rainyDays: 8 }));
  vi.mocked(getClimate).mockResolvedValueOnce(months(30)).mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce(months(35));
  render(<CompareClimateForm />);
  await userEvent.type(screen.getByLabelText('Cidade 1'), 'curitiba{Enter}');
  await userEvent.type(screen.getByLabelText('Cidade 2'), 'manaus{Enter}');
  await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

  const table = await screen.findByRole('table');
  expect(getClimate).toHaveBeenCalledTimes(3);
  expect(within(table).getByRole('row', { name: /Máxima média/ })).toHaveTextContent('24,5 °C29,5 °C');
  expect(within(table).getByRole('row', { name: /Mês mais frio/ })).toHaveTextContent('janeiro');
  expect(within(table).getByRole('row', { name: /Chuva por ano/ })).toHaveTextContent('1.200 mm');
  await userEvent.selectOptions(screen.getByLabelText('Ver mês a mês'), 'Dias com chuva');
  expect(screen.getByLabelText('Dias com chuva')).toHaveTextContent('Curitiba: 8Manaus: 8');
});

it('shows a past day, and refuses the future', async () => {
  vi.mocked(getPastDay).mockResolvedValue({ min: 11.7, max: 17.2, rain: 2, wind: null, sky: 'drizzle' });
  render(<PastWeatherForm />);
  await userEvent.type(screen.getByLabelText('Cidade'), 'curitiba{Enter}');
  fireEvent.change(screen.getByLabelText('Dia'), { target: { value: '2999-01-01' } });
  expect(screen.getByRole('alert')).toHaveTextContent('Escolha um dia entre 01/01/1940');
  expect(getPastDay).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText('Dia'), { target: { value: '1990-07-10' } });
  expect(await screen.findByText('17,2 °C')).toBeInTheDocument();
  expect(screen.getByText('terça-feira, 10 de julho de 1990')).toBeInTheDocument();
  expect(screen.getByText('Garoa')).toBeInTheDocument();
  expect(screen.queryByText('Vento mais forte')).not.toBeInTheDocument();
});

it('finds the elevation of a city and of a point, zero included', async () => {
  vi.mocked(getElevation).mockResolvedValueOnce(1621).mockResolvedValueOnce(0);
  render(<ElevationForm />);
  await userEvent.type(screen.getByLabelText('Cidade'), 'campos do jord{Enter}');
  expect(await screen.findByText('1.621 m')).toBeInTheDocument();

  await userEvent.selectOptions(screen.getByLabelText('Procurar por'), 'point');
  expect(screen.queryByText('1.621 m')).not.toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Latitude e longitude'), 'abc{Enter}');
  expect(screen.getByRole('alert')).toHaveTextContent('Não entendi');
  await userEvent.clear(screen.getByLabelText('Latitude e longitude'));
  await userEvent.type(screen.getByLabelText('Latitude e longitude'), '-30, -30{Enter}');
  expect(await screen.findByText('0 m')).toBeInTheDocument();
  expect(screen.getByText(/pontos no mar/)).toBeInTheDocument();
});

it('lists the holidays of a country, regional ones marked', async () => {
  const year = new Date().getFullYear();
  vi.mocked(getWorldHolidays).mockResolvedValue([
    { date: '2027-01-01', name: "New Year's Day", localName: "New Year's Day", kind: 'public', regions: [] },
    { date: '2027-02-12', name: "Lincoln's Birthday", localName: "Lincoln's Birthday", kind: 'observance', regions: ['CA', 'NY'] },
    { date: '2027-07-04', name: 'Independence Day', localName: 'Independence Day', kind: 'public', regions: [] },
  ]);
  render(<WorldHolidaysForm />);
  await screen.findByRole('option', { name: 'Portugal' });
  await userEvent.selectOptions(screen.getByLabelText('País'), 'US');
  await userEvent.clear(screen.getByLabelText('Ano'));
  await userEvent.type(screen.getByLabelText('Ano'), String(year + 51));
  expect(screen.getByRole('alert')).toHaveTextContent(`entre ${year - 50} e ${year + 50}`);
  await userEvent.clear(screen.getByLabelText('Ano'));
  await userEvent.type(screen.getByLabelText('Ano'), '2027');

  expect(await screen.findByText('Ano-Novo')).toBeInTheDocument();
  expect(getWorldHolidays).toHaveBeenLastCalledWith('US', 2027);
  // 4 de julho de 2027 cai em um domingo.
  expect(screen.getByText('2 feriados valem no país todo; 1 cai de segunda a sexta.')).toBeInTheDocument();
  expect(screen.getByText('data comemorativa, sem folga; só em parte do país: CA, NY')).toBeInTheDocument();
});
