import { act, fireEvent, render, screen } from '@testing-library/react';
import { getCountryAt, getStationPosition, getStationTrack } from '../../services/publicData';
import { SpaceStationForm } from './SpaceStationForm';

vi.mock('../../services/publicData', () => ({
  getCountryAt: vi.fn(),
  getStationPosition: vi.fn(),
  getStationTrack: vi.fn(),
}));
const position = vi.mocked(getStationPosition);
const country = vi.mocked(getCountryAt);
const here = { latitude: -15.8, longitude: -47.9, altitude: 420.6, velocity: 27578.6, daylight: true };
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers();
  position.mockReset().mockResolvedValue(here);
  country.mockReset().mockResolvedValue('BR');
  vi.mocked(getStationTrack).mockReset().mockResolvedValue([here, { ...here, longitude: -40 }]);
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('SpaceStationForm', () => {
  it('shows where the station is and follows it', async () => {
    const { container } = render(<SpaceStationForm />);
    await wait(0);
    expect(screen.getByText('Brasil')).toBeInTheDocument();
    expect(screen.getByText('27.579 km/h')).toBeInTheDocument();
    expect(container.querySelector('.iss-track')).toBeInTheDocument();

    country.mockResolvedValue(null);
    await wait(5000);
    expect(screen.getByText('o mar')).toBeInTheDocument();
    expect(getStationTrack).toHaveBeenCalledTimes(1);
  });

  it('counts a slow answer as part of the wait', async () => {
    position.mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve(here), 3000)));
    render(<SpaceStationForm />);
    await wait(4900);
    expect(position).toHaveBeenCalledTimes(1);
    await wait(200);
    expect(position).toHaveBeenCalledTimes(2);
  });

  it('stops asking when paused, hidden or closed', async () => {
    const { unmount } = render(<SpaceStationForm />);
    await wait(0);
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    await wait(20_000);
    expect(position).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Continuar ao vivo' }));
    await wait(0);
    expect(position).toHaveBeenCalledTimes(2);

    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    await wait(20_000);
    expect(position).toHaveBeenCalledTimes(2);

    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    unmount();
    await wait(20_000);
    expect(position).toHaveBeenCalledTimes(2);
  });

  it('keeps the last position when the service fails, and recovers', async () => {
    render(<SpaceStationForm />);
    await wait(0);
    position.mockRejectedValueOnce(new Error('HTTP 500'));
    await wait(5000);
    expect(screen.getByRole('alert')).toHaveTextContent('última posição');
    expect(screen.getByText('Brasil')).toBeInTheDocument();

    await wait(5000);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('still shows the position when the country lookup fails', async () => {
    country.mockRejectedValue(new Error('HTTP 500'));
    render(<SpaceStationForm />);
    await wait(0);
    expect(screen.getByText('421 km')).toBeInTheDocument();
    expect(screen.queryByText('Passando sobre')).not.toBeInTheDocument();
  });
});
