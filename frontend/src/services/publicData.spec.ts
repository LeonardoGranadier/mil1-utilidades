import { getIndexSeries, getLotteryResult, getPasswordLeakCount } from './publicData';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('publicData', () => {
  it('never sends the password, only the first 5 characters of its hash', async () => {
    fetchMock.mockResolvedValue(new Response('D09CA3762AF61E59520943DC26494F8941B:42'));

    expect(await getPasswordLeakCount('123456')).toBe(42);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.pwnedpasswords.com/range/7C4A8');
    expect(JSON.stringify(init)).not.toContain('123456');
    expect(init).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Add-Padding': 'true' } });
  });

  it('always sends the date range: without it the Central Bank answers 304 with no body', async () => {
    fetchMock.mockResolvedValue(Response.json([{ data: '01/07/1994', valor: '6.84' }]));

    await getIndexSeries('ipca');

    expect(fetchMock.mock.calls[0][0]).toMatch(/sgs\.433\/dados\?formato=json&dataInicial=01\/07\/1994&dataFinal=\d{2}\/\d{2}\/\d{4}$/);
  });

  it('rejects a non-OK response', async () => {
    fetchMock.mockResolvedValue(new Response('erro', { status: 500 }));
    await expect(getLotteryResult('megasena', 99999)).rejects.toThrow('HTTP 500');
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/megasena\/99999$/);
  });
});
