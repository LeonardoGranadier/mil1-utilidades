import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getEarthquakes } from '../../services/publicData';
import type { Earthquake } from '../../utils/earthquakes';
import { EarthquakesForm } from './EarthquakesForm';

vi.mock('../../services/publicData', () => ({ getEarthquakes: vi.fn() }));
const mock = vi.mocked(getEarthquakes);

const quake = (id: string, over: Partial<Earthquake> = {}): Earthquake => ({
  id, magnitude: 3, place: '10 km N of Kushima, Japan', time: 0, latitude: 31, longitude: 131, depth: 12.4,
  url: 'https://earthquake.usgs.gov/x', ...over,
});

beforeEach(() => {
  mock.mockReset().mockResolvedValue([
    quake('weak'),
    quake('strong', { magnitude: 6.1, place: '199 km N of Palu, Indonesia', latitude: 1, longitude: 119 }),
  ]);
  localStorage.clear();
});

describe('EarthquakesForm', () => {
  it('lists the earthquakes, sorts by strength and shows the details', async () => {
    const user = userEvent.setup();
    render(<EarthquakesForm />);
    expect(await screen.findByText('2 terremotos')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Ordem'), 'Mais fortes primeiro');
    const [first] = within(screen.getByRole('list')).getAllByRole('button');
    expect(first).toHaveTextContent('6,1');
    await user.click(first);

    expect(screen.getByRole('status')).toHaveTextContent('199 km a N de Palu, Indonésia');
    expect(screen.getByRole('status')).toHaveTextContent('12 km');
  });

  it('picks the nearest earthquake on the map, and nothing when tapping far away', async () => {
    const { container } = render(<EarthquakesForm />);
    await screen.findByText('2 terremotos');
    const map = container.querySelector('svg')!;
    map.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 500 }) as DOMRect;

    fireEvent.click(map, { clientX: 100, clientY: 100 });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    fireEvent.click(map, { clientX: 840, clientY: 240 });
    expect(screen.getByRole('status')).toHaveTextContent('Palu');
  });

  it('warns when USGS is down and recovers on refresh', async () => {
    mock.mockRejectedValueOnce(new Error('HTTP 503'));
    const user = userEvent.setup();
    render(<EarthquakesForm />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Atualizar' }));
    expect(await screen.findByText('2 terremotos')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('ignores the answer for a period that is no longer selected', async () => {
    let answer: (value: Earthquake[]) => void = () => {};
    mock.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const user = userEvent.setup();
    render(<EarthquakesForm />);
    await user.selectOptions(screen.getByLabelText('Período'), '4.5_week');
    await screen.findByText('2 terremotos');
    answer([]);

    await expect(screen.findByText('0 terremotos', undefined, { timeout: 200 })).rejects.toThrow();
    expect(mock).toHaveBeenLastCalledWith('4.5_week');
  });
});
