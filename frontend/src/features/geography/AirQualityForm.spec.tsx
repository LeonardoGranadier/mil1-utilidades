import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getAirQuality } from '../../services/publicData';
import { AirQualityForm } from './AirQualityForm';

vi.mock('../../services/publicData', () => ({ getAirQuality: vi.fn() }));
const airMock = vi.mocked(getAirQuality);

beforeEach(() => {
  localStorage.clear();
  airMock.mockReset().mockResolvedValue({
    time: '2026-12-26T13:00', index: 72, pollutants: { pm25: 3.8, pm10: null, ozone: 145, nitrogenDioxide: 1.9 },
    worst: [{ date: '2026-12-27', time: '2026-12-27T15:00', index: 160 }],
  });
});

it('classifies the air of a city, and retries after a failure', async () => {
  airMock.mockRejectedValueOnce(new Error('x'));
  render(<AirQualityForm />);
  expect(airMock).not.toHaveBeenCalled();
  await userEvent.type(screen.getByLabelText('Cidade'), 'curitiba{Enter}');
  await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

  expect(await screen.findByText('Moderada')).toBeInTheDocument();
  expect(screen.getByText('Índice (AQI): 72')).toBeInTheDocument();
  expect(screen.getByText('3,8 µg/m³')).toBeInTheDocument();
  expect(screen.queryByText('Partículas (PM10)')).not.toBeInTheDocument();
  expect(screen.getByText('Amanhã').nextSibling).toHaveTextContent('160 (ruim), às 15:00');
});
