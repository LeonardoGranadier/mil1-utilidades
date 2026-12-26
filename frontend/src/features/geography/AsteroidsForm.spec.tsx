import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getAsteroids, type Asteroid } from '../../services/asteroids';
import { AsteroidsForm } from './AsteroidsForm';

vi.mock('../../services/asteroids', () => ({ getAsteroids: vi.fn() }));
const asteroidsMock = vi.mocked(getAsteroids);

const at = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();
const asteroid = (id: string, hours: number, distance: number, extra: Partial<Asteroid> = {}): Asteroid => ({
  id, name: id, time: at(hours), timeMargin: 1, distance, minDistance: distance, maxDistance: distance, speed: 10, size: { min: 10, max: 22 }, ...extra,
});

beforeEach(() => {
  localStorage.clear();
  asteroidsMock.mockReset().mockResolvedValue([
    asteroid('PASSOU', -5, 100_000),
    asteroid('LONGE', 24, 3_844_000, { size: { min: 340, max: 340 } }),
    asteroid('PERTO', 48, 768_800, { timeMargin: 1099, minDistance: 500_000, maxDistance: 1_200_000 }),
  ]);
});

it('drops the ones already gone, highlights the closest and sorts', async () => {
  asteroidsMock.mockRejectedValueOnce(new Error('x'));
  render(<AsteroidsForm />);
  await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

  expect(await screen.findByText('O que passa mais perto: PERTO')).toBeInTheDocument();
  expect(screen.getByText('2 asteroides nos próximos 30 dias')).toBeInTheDocument();
  expect(screen.getByText('2× a distância da Lua')).toBeInTheDocument();
  expect(screen.getByText('500.000 km a 1,2 milhão de km')).toBeInTheDocument();
  expect(screen.getAllByText(/± 18 h/)).toHaveLength(2);
  expect(screen.getByText('Tamanho: 340 m')).toBeInTheDocument();

  const names = () => screen.getAllByRole('listitem').map((item) => item.querySelector('a')!.textContent);
  expect(names()).toEqual(['LONGE', 'PERTO']);
  await userEvent.selectOptions(screen.getByLabelText('Ordem'), 'nearest');
  expect(names()).toEqual(['PERTO', 'LONGE']);
});

it('explains an empty list', async () => {
  asteroidsMock.mockResolvedValue([]);
  render(<AsteroidsForm />);
  expect(await screen.findByText(/^Nenhum asteroide conhecido/)).toBeInTheDocument();
});
