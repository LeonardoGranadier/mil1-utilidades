import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getForecast } from '../../services/publicData';
import type { Forecast } from '../../utils/weather';
import { WeatherForm } from './WeatherForm';

vi.mock('../../services/publicData', () => ({ getForecast: vi.fn() }));
const forecastMock = vi.mocked(getForecast);

const forecast: Forecast = {
  now: { time: '2026-12-26T21:45', temperature: 18.6, feelsLike: 19.2, humidity: 80, wind: 7.4, sky: 'clear', isDay: false },
  hours: [{ time: '2026-12-26T22:00', temperature: -0.3, rainChance: 35, sky: 'rain', isDay: false }],
  days: [
    { date: '2026-12-26', min: 15, max: 27, rainChance: 60, rain: 4.25, uv: 11.3, sky: 'storm' },
    { date: '2026-12-27', min: 14, max: 25, rainChance: null, rain: null, uv: null, sky: null },
  ],
};

beforeEach(() => {
  localStorage.clear();
  forecastMock.mockReset().mockResolvedValue(forecast);
});

async function choose() {
  await userEvent.type(screen.getByLabelText('Cidade'), 'curitiba{Enter}');
}

describe('WeatherForm', () => {
  it('shows now, the next hours and days in the time of the city', async () => {
    render(<WeatherForm />);
    expect(forecastMock).not.toHaveBeenCalled();
    await choose();

    expect(await screen.findByText('Agora, 21:45 na cidade')).toBeInTheDocument();
    expect(forecastMock).toHaveBeenCalledWith(-25.42, -49.26);
    expect(screen.getByText('19°C', { selector: '.weather-now strong' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Céu limpo' })).toHaveTextContent('🌙');
    expect(screen.getByText('22:00')).toBeInTheDocument();
    expect(screen.getByText('0°')).toBeInTheDocument();
    expect(screen.getByText('Hoje')).toBeInTheDocument();
    expect(screen.getByText(/^Chuva 60% \(4,[23] mm\) · UV 11$/)).toBeInTheDocument();
    expect(screen.getByText(/^dom\., 27\/12$/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open-Meteo.com' })).toBeInTheDocument();
  });

  it('offers to try again after a failure', async () => {
    forecastMock.mockRejectedValueOnce(new Error('HTTP 503'));
    render(<WeatherForm />);
    await choose();
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Hoje')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
