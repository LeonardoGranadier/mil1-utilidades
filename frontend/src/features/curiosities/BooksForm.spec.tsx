import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BooksForm } from './BooksForm';

const fetchMock = vi.fn<(url: string) => Promise<Response>>();
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

async function search(text: string) {
  render(<BooksForm />);
  await userEvent.type(screen.getByLabelText('Título, autor ou ISBN'), text);
  await userEvent.click(screen.getByRole('button', { name: 'Consultar' }));
}

it('lists books by title, asking for Portuguese editions', async () => {
  fetchMock.mockImplementation(() =>
    json({ docs: [{ key: '/works/OL1W', title: 'Dom Casmurro', author_name: ['Machado de Assis'], first_publish_year: 1899, edition_count: 116, cover_i: 7 }] }),
  );
  await search('dom casmurro');
  expect(await screen.findByRole('link', { name: 'Dom Casmurro' })).toHaveAttribute('href', 'https://openlibrary.org/works/OL1W');
  expect(screen.getByText('Primeira publicação: 1899 · 116 edições')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock.mock.calls[0][0]).toContain('q=dom%20casmurro&limit=10&lang=pt');
});

it('finds a Brazilian ISBN that Open Library does not know', async () => {
  fetchMock.mockImplementation((url) =>
    url.includes('brasilapi') ? json({ title: 'As aulas', authors: [], publisher: 'Companhia', page_count: 90 }) : json({ docs: [] }),
  );
  await search('9788535910667');
  expect(await screen.findByRole('heading', { name: 'As aulas' })).toBeInTheDocument();
  expect(screen.getByText('Companhia')).toBeInTheDocument();
});

it('only says "not found" when both sources answered', async () => {
  fetchMock.mockImplementation((url) => (url.includes('brasilapi') ? json({}, 500) : json({ docs: [] })));
  await search('9788535910667');
  expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível consultar agora');

  fetchMock.mockImplementation((url) => (url.includes('brasilapi') ? json({}, 400) : json({ docs: [] })));
  await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
  expect(await screen.findByText(/Esse ISBN é válido, mas/)).toBeInTheDocument();
});

it('refuses an ISBN with a wrong digit without asking anyone', async () => {
  await search('9788535910668');
  expect(screen.getByRole('alert')).toHaveTextContent('há um dígito errado');
  expect(fetchMock).not.toHaveBeenCalled();
});
