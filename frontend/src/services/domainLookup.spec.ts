import { getDomain } from './publicData';

const LIST = { services: [[['org'], ['https://rdap.example/']]] };
const domain = (name: string) => ({ objectClassName: 'domain', ldhName: name, nameservers: [{ ldhName: 'ns.a' }] });

/** Responde pelo final do endereço; o que não está na lista dá 404. */
function answer(byName: Record<string, object | number>) {
  const fetchMock = vi.fn(async (url: string) => {
    if (url.includes('iana.org')) return new Response(JSON.stringify(LIST));
    const found = byName[url.slice(url.lastIndexOf('/') + 1)] ?? 404;
    return typeof found === 'number' ? new Response('{}', { status: found }) : new Response(JSON.stringify(found));
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
afterEach(() => vi.unstubAllGlobals());

describe('getDomain', () => {
  it('goes up from a subdomain, whether the registry answers 404 or 400', async () => {
    answer({ 'www.a.org': 400, 'a.org': domain('A.ORG') });
    expect(await getDomain('www.a.org')).toMatchObject({ name: 'a.org' });
    answer({ 'a.org': domain('A.ORG') });
    expect(await getDomain('www.a.org')).toMatchObject({ name: 'a.org' });
  });

  it('says a domain is not registered only when the registry said so', async () => {
    answer({});
    expect(await getDomain('livre.org')).toBe('unknown');
    answer({ 'livre.org': 400 });
    await expect(getDomain('livre.org')).rejects.toThrow('HTTP 400');
    answer({ 'livre.org': 503 });
    await expect(getDomain('livre.org')).rejects.toThrow('HTTP 503');
  });

  it('asks Registro.br directly, and knows the endings without a lookup', async () => {
    const fetchMock = answer({ 'a.com.br': domain('a.com.br') });
    expect(await getDomain('a.com.br')).toMatchObject({ name: 'a.com.br' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await getDomain('a.io')).toBe('unsupported');
  });
});
