import { getNearbyArticles } from './publicData';

afterEach(() => vi.unstubAllGlobals());

it('sends Wikipedia only a rounded position, with no cookies or referrer', async () => {
  const fetchMock = vi.fn(async (..._args: Parameters<typeof fetch>) => new Response('{"batchcomplete":true}'));
  vi.stubGlobal('fetch', fetchMock);

  await getNearbyArticles('pt', -23.5489123, -46.6388456);

  const [url, options] = fetchMock.mock.calls[0];
  expect(new URL(String(url)).searchParams.get('ggscoord')).toBe('-23.549|-46.639');
  expect(String(url)).not.toContain('5489');
  expect(options).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
});
