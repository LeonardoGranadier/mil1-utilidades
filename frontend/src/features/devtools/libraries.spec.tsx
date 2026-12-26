import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CompareLibrariesForm } from './CompareLibrariesForm';
import { LibraryFlawsForm } from './LibraryFlawsForm';
import { PythonPackageForm } from './PythonPackageForm';

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const flaw = {
  id: 'GHSA-jfh8', summary: 'Remote code injection', database_specific: { severity: 'CRITICAL' },
  affected: [{ package: { name: 'g:log4j' }, ranges: [{ type: 'ECOSYSTEM', events: [{ introduced: '2.0' }, { fixed: '2.15.0' }] }] }],
};

it('shows the flaws, and never calls an unknown library safe', async () => {
  fetchMock.mockImplementation((url) => {
    if (url.endsWith('/querybatch')) return json({ results: [{ vulns: [{ id: 'GHSA-jfh8' }] }, {}, {}, {}] });
    if (url.endsWith('/query')) return json({ vulns: [flaw] });
    if (url.includes('tipo')) return json({}, 404);
    return url.includes('duvida') ? json({}, 500) : json({});
  });
  render(<LibraryFlawsForm />);
  const text = screen.getByLabelText(/Bibliotecas com versão/);
  await userEvent.type(text, 'g:log4j:2.14.1\ng:tipo:1.0\ng:boa:1.0\ng:duvida:1.0\ng:semversao');
  await userEvent.click(screen.getByRole('button', { name: 'Procurar falhas' }));

  expect(await screen.findByText('3 bibliotecas verificadas: 1 com falhas conhecidas.')).toBeInTheDocument();
  expect(screen.getByText('Todas estas falhas estão corrigidas na versão 2.15.0.')).toBeInTheDocument();
  expect(screen.getByText(/Não encontradas na base pública/).parentElement).toHaveTextContent('g:tipo 1.0');
  expect(screen.getByText(/não deu para confirmar/).parentElement).toHaveTextContent('g:duvida 1.0');
  expect(screen.getByText('Ver a biblioteca sem falhas conhecidas').parentElement).toHaveTextContent('g:boa 1.0');
  expect(screen.getByText(/por não terem versão/).parentElement).toHaveTextContent('g:semversao');
  expect(screen.getByText('mvn dependency:list')).toBeInTheDocument();

  await userEvent.type(text, 'x');
  expect(screen.queryByText(/bibliotecas verificadas/)).not.toBeInTheDocument();
});

it('sends only names and versions, never the file', async () => {
  fetchMock.mockImplementation((url) => (url.endsWith('/querybatch') ? json({ results: [{}] }) : json({})));
  render(<LibraryFlawsForm />);
  await userEvent.click(screen.getByLabelText(/Bibliotecas com versão/));
  await userEvent.paste('{"name":"projeto-secreto","dependencies":{"react":"^18.2.0"}}');
  await userEvent.click(screen.getByRole('button', { name: 'Procurar falhas' }));
  expect(await screen.findByText('1 biblioteca verificada: nenhuma falha conhecida.')).toBeInTheDocument();
  expect(screen.getByLabelText('Linguagem')).toHaveValue('npm');
  expect(JSON.stringify(fetchMock.mock.calls)).not.toContain('secreto');
});

it('compares libraries and points out the unknown ones', async () => {
  fetchMock.mockImplementation((url) => {
    if (url.includes('naoexiste')) return json({}, 404);
    if (url.includes('/projects/')) return json({ starsCount: 251537, openIssuesCount: 12 });
    if (url.includes('registry.npmjs')) return json({ name: 'x', version: '1', dependencies: { a: '1', b: '1' } });
    if (url.includes('/versions/')) return json({ licenses: ['MIT'], relatedProjects: [{ projectKey: { id: 'github.com/a/b' }, relationType: 'SOURCE_REPO' }] });
    if (url.includes('npmjs')) return json({}, 500);
    if (url.includes('osv.dev')) return json({});
    return json({ versions: [{ versionKey: { version: '18.0.0' }, publishedAt: '2026-03-10T00:00:00Z', isDefault: true }] });
  });
  render(<CompareLibrariesForm />);
  await userEvent.type(screen.getByLabelText(/De 2 a 4/), 'react{Enter}');
  expect(screen.getByRole('alert')).toHaveTextContent('Digite de 2 a 4 nomes');
  await userEvent.type(screen.getByLabelText(/De 2 a 4/), ', vue, naoexiste{Enter}');
  const table = await screen.findByRole('table');
  expect(within(table).getAllByRole('columnheader')).toHaveLength(3);
  expect(within(table).getByRole('row', { name: /Dependências diretas/ })).toHaveTextContent('22');
  expect(within(table).getAllByRole('link', { name: /251,5/ })[0]).toHaveAttribute('href', 'https://github.com/a/b');
  expect(within(table).queryByText('Downloads na semana')).not.toBeInTheDocument();
  expect(screen.getByText('Não encontradas:').parentElement).toHaveTextContent('naoexiste');
});

it('shows a Python package, with a withdrawn version marked', async () => {
  fetchMock.mockImplementation((url) =>
    url.includes('osv.dev') ? json({}, 500) : json({ info: { name: 'x', version: '1.0', yanked: true, yanked_reason: 'defeito', requires_python: '>=3.10' }, urls: [] }),
  );
  render(<PythonPackageForm />);
  await userEvent.type(screen.getByLabelText('Nome do pacote'), 'x==1.0{Enter}');
  expect(await screen.findByText('O autor retirou esta versão. Use outra.')).toBeInTheDocument();
  expect(screen.getByText('>=3.10')).toBeInTheDocument();
  expect(screen.getByText('Não foi possível verificar agora.')).toBeInTheDocument();
  expect(fetchMock.mock.calls[0][0]).toBe('https://pypi.org/pypi/x/1.0/json');
});
