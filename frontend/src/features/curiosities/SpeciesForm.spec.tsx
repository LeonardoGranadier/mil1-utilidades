import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getSpecies, getSpeciesRange, searchSpecies } from '../../services/publicData';
import type { FoundSpecies, Species } from '../../utils/species';
import { SpeciesForm } from './SpeciesForm';

vi.mock('../../services/publicData', () => ({ getSpecies: vi.fn(), getSpeciesRange: vi.fn(), searchSpecies: vi.fn() }));

const jaguar: FoundSpecies = { id: 1, common: 'Onça', scientific: 'Panthera onca', rank: 'species', group: 'mammal', matched: 'Onça-pintada' };
const page: Species = {
  ...jaguar, extinct: false, observations: 9393, summary: 'A onça-pintada é um felino.',
  photos: [{ id: 7, url: 'https://x/7.jpg', author: 'Ana', license: 'CC BY-NC 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/' }],
  ancestors: [{ id: 5, rank: 'kingdom', scientific: 'Animalia', common: 'Animais' }, { id: 6, rank: 'family', scientific: 'Felidae', common: 'Felídeos' }],
};

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
  vi.mocked(getSpecies).mockResolvedValue(page);
  vi.mocked(getSpeciesRange).mockResolvedValue({ key: 9, records: 97458, countries: ['BR', 'PY'], states: ['Mato Grosso', 'Amazonas'], threat: 'NT' });
});

const search = (text: string) => userEvent.type(screen.getByLabelText('Nome popular ou científico'), `${text}{Enter}`);

it('goes from the list to the page of a species, and to its family', async () => {
  vi.mocked(searchSpecies).mockResolvedValue([jaguar, { ...jaguar, id: 2, common: 'Onça-parda', matched: null }]);
  render(<SpeciesForm />);
  await search('onça-pintada');
  const list = await screen.findByRole('list');
  expect(within(list).getAllByRole('button')).toHaveLength(2);
  expect(within(list).queryByRole('img')).not.toBeInTheDocument();
  await userEvent.click(within(list).getByRole('button', { name: /também chamado de Onça-pintada/ }));

  expect(await screen.findByRole('img', { name: 'Onça, foto 1' })).toBeInTheDocument();
  expect(screen.getByText(/© Ana/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'CC BY-NC 4.0' })).toBeInTheDocument();
  expect(await screen.findByText('Quase ameaçada')).toBeInTheDocument();
  expect(screen.getByText('Países com mais registros:').parentElement).toHaveTextContent('Brasil, Paraguai.');
  expect(screen.getByText('No Brasil:').parentElement).toHaveTextContent('Mato Grosso, Amazonas.');
  expect(getSpeciesRange).toHaveBeenCalledWith('Panthera onca', 'species', 'Animalia');

  await userEvent.click(screen.getByRole('button', { name: /Felídeos/ }));
  expect(getSpecies).toHaveBeenLastCalledWith(6, 'pt');
  await userEvent.click(screen.getByRole('button', { name: /Voltar aos resultados/ }));
  expect(screen.getByRole('button', { name: /Onça-parda/ })).toBeInTheDocument();
});

it('keeps the page when only the map fails', async () => {
  vi.mocked(searchSpecies).mockResolvedValue([jaguar]);
  vi.mocked(getSpecies).mockResolvedValue({ ...page, photos: [] });
  vi.mocked(getSpeciesRange).mockRejectedValueOnce(new Error('x'));
  render(<SpeciesForm />);
  await search('panthera onca');
  expect(await screen.findByText('A onça-pintada é um felino.')).toBeInTheDocument();
  expect(screen.getByText(/Nenhuma foto desta espécie tem licença/)).toBeInTheDocument();
  expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível consultar o mapa');
  expect(screen.queryByText('Risco de extinção')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
  expect(await screen.findByText('Quase ameaçada')).toBeInTheDocument();
});

it('hides the half of the map without records, and says when none loads', async () => {
  vi.mocked(searchSpecies).mockResolvedValue([jaguar]);
  const { container } = render(<SpeciesForm />);
  await search('panthera onca');
  await screen.findByText('Quase ameaçada');
  fireEvent.error(container.querySelectorAll('.world-map image')[1]);
  expect(container.querySelectorAll('.world-map image')).toHaveLength(1);
  fireEvent.error(container.querySelector('.world-map image')!);
  expect(screen.getByText('Não foi possível consultar o mapa agora.')).toBeInTheDocument();
  expect(screen.getByText('No Brasil:')).toBeInTheDocument();
});

it('says when nothing was found, and asks for a longer name', async () => {
  vi.mocked(searchSpecies).mockResolvedValue([]);
  render(<SpeciesForm />);
  await search('x');
  expect(screen.getByRole('alert')).toHaveTextContent('pelo menos 2 letras');
  expect(searchSpecies).not.toHaveBeenCalled();
  await search('yz');
  expect(await screen.findByText(/Nada encontrado/)).toBeInTheDocument();
});
