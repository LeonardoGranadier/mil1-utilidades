import {
  addServerFavorite,
  clearServerHistory,
  getServerFavorites,
  getServerHistory,
  migrateLocalData,
  recordServerVisit,
  removeServerFavorite,
} from './sync';

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

describe('sync', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('lists favorites as-is', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(['pdf/comprimir']));
    vi.stubGlobal('fetch', fetchMock);

    expect(await getServerFavorites()).toEqual(['pdf/comprimir']);
  });

  it('adds a favorite by toolId', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await addServerFavorite('pdf/comprimir');

    const [, options] = fetchMock.mock.calls[0]!;
    expect(JSON.parse(options.body as string)).toEqual({ toolId: 'pdf/comprimir' });
  });

  it('URL-encodes the toolId when removing a favorite (it contains a "/")', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await removeServerFavorite('pdf/comprimir');

    const [url] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`${import.meta.env.VITE_API_URL}/sync/favorites/pdf%2Fcomprimir`);
  });

  // O backend fala "toolId" (nome do campo no Prisma) — este service
  // converte pra "id" na borda, mesma forma que a versão local
  // (utils/history.ts, ADR-039) já usa.
  it('maps the wire "toolId" field to "id" when listing history', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse([{ toolId: 'pdf/comprimir', visitedAt: 1000 }]));
    vi.stubGlobal('fetch', fetchMock);

    expect(await getServerHistory()).toEqual([{ id: 'pdf/comprimir', visitedAt: 1000 }]);
  });

  it('sends "toolId" (not "id") when recording a visit', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await recordServerVisit('pdf/comprimir');

    const [, options] = fetchMock.mock.calls[0]!;
    expect(JSON.parse(options.body as string)).toEqual({ toolId: 'pdf/comprimir' });
  });

  it('clears the history', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await clearServerHistory();

    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`${import.meta.env.VITE_API_URL}/sync/history`);
    expect(options.method).toBe('DELETE');
  });

  it('converts "id" back to "toolId" when migrating local history entries', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await migrateLocalData(['pdf/comprimir'], [{ id: 'dev-tools/json-formatter', visitedAt: 5000 }]);

    const [, options] = fetchMock.mock.calls[0]!;
    expect(JSON.parse(options.body as string)).toEqual({
      favorites: ['pdf/comprimir'],
      history: [{ toolId: 'dev-tools/json-formatter', visitedAt: 5000 }],
    });
  });
});
