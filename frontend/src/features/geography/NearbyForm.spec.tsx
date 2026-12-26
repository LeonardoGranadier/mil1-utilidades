import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getNearbyArticles } from '../../services/publicData';
import { NearbyForm } from './NearbyForm';

vi.mock('../../services/publicData', () => ({ getNearbyArticles: vi.fn() }));
const mock = vi.mocked(getNearbyArticles);
const article = (id: number, distance: number) => ({
  id, title: `Lugar ${id}`, description: 'museu', url: `https://pt.wikipedia.org/?curid=${id}`, thumbnail: null, distance,
});
const getCurrentPosition = vi.fn<Geolocation['getCurrentPosition']>();
const position = { coords: { latitude: -23.5, longitude: -46.6 } } as GeolocationPosition;

beforeEach(() => {
  localStorage.clear();
  mock.mockReset().mockResolvedValue([article(1, 123), article(2, 4560)]);
  getCurrentPosition.mockReset();
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
});
afterEach(() => {
  Reflect.deleteProperty(navigator, 'geolocation');
});

describe('NearbyForm', () => {
  it('asks for nothing until the person acts, then lists what is near', async () => {
    getCurrentPosition.mockImplementation((done) => done(position));
    const user = userEvent.setup();
    render(<NearbyForm />);
    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(mock).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /Usar minha localização/ }));

    expect(await screen.findByRole('link', { name: /Lugar 1/ })).toHaveAttribute('href', 'https://pt.wikipedia.org/?curid=1');
    expect(screen.getByText('120 m')).toBeInTheDocument();
    expect(screen.getByText('4,6 km')).toBeInTheDocument();
    expect(mock).toHaveBeenCalledWith('pt', -23.5, -46.6);
  });

  it('works from a city without touching the location', async () => {
    const user = userEvent.setup();
    render(<NearbyForm />);
    await user.selectOptions(screen.getByLabelText('Ou escolha um estado'), 'Bahia');

    expect(await screen.findByRole('heading', { name: 'Perto de Salvador' })).toBeInTheDocument();
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it.each([
    [1, /não liberou/],
    [3, /Não foi possível descobrir/],
  ])('explains location error %i', async (code, message) => {
    getCurrentPosition.mockImplementation((_done, fail) => fail?.({ code } as GeolocationPositionError));
    const user = userEvent.setup();
    render(<NearbyForm />);
    await user.click(screen.getByRole('button', { name: /Usar minha localização/ }));
    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(mock).not.toHaveBeenCalled();
  });

  it('ignores a location that arrives after a city was chosen', async () => {
    let answer: PositionCallback = () => {};
    getCurrentPosition.mockImplementation((done) => {
      answer = done;
    });
    const user = userEvent.setup();
    render(<NearbyForm />);
    await user.click(screen.getByRole('button', { name: /Usar minha localização/ }));
    await user.selectOptions(screen.getByLabelText('Ou escolha um estado'), 'Bahia');
    act(() => answer(position));

    expect(await screen.findByRole('heading', { name: 'Perto de Salvador' })).toBeInTheDocument();
    expect(mock).not.toHaveBeenCalledWith('pt', -23.5, -46.6);
  });

  it('says when there is nothing nearby, and retries after a failure', async () => {
    mock.mockReset().mockRejectedValueOnce(new Error('HTTP 503')).mockResolvedValue([]);
    const user = userEvent.setup();
    render(<NearbyForm />);
    await user.selectOptions(screen.getByLabelText('Ou escolha um estado'), 'Bahia');
    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText(/Nenhum lugar/)).toBeInTheDocument();
  });
});
