import { parseDnsAnswer, readMail } from './dnsRecords';
import { domainCandidates, parseDomain, rdapServer } from './domainInfo';
import { parseGithub, parseGithubUser } from './githubProfile';
import { parseHostname } from './hostname';
import { parseDownloads, parseManifest, parsePackage, parseVulnerabilities } from './npmPackage';

const record = (value: string) => ({ value, ttl: 60 });

it('takes a hostname out of what was pasted', () => {
  expect(parseHostname(' https://www.Exemplo.com.br/a?b=1 ')).toBe('www.exemplo.com.br');
  expect(parseHostname('café.com.br')).toBe('xn--caf-dma.com.br');
  expect(parseHostname('_dmarc.exemplo.com')).toBe('_dmarc.exemplo.com');
  for (const wrong of ['', 'exemplo', '1.2.3.4', 'a b.com', 'eu@exemplo.com', '[::1]', 'a..com', '-a.com']) expect(parseHostname(wrong)).toBeNull();
});

describe('DNS', () => {
  it('reads one type, joins long texts and drops the final dot', () => {
    const answer = { Status: 0, Answer: [{ type: 5, TTL: 9, data: 'b.com.' }, { type: 1, TTL: 28, data: '1.2.3.4' }] };
    expect(parseDnsAnswer(answer, 'A')).toEqual([{ value: '1.2.3.4', ttl: 28 }]);
    expect(parseDnsAnswer(answer, 'CNAME')).toEqual([{ value: 'b.com', ttl: 9 }]);
    expect(parseDnsAnswer({ Status: 0, Answer: [{ type: 16, TTL: 1, data: '"v=spf1 a" "b -all"' }] }, 'TXT')[0]).toMatchObject({ value: 'v=spf1 ab -all' });
    expect(parseDnsAnswer({ Status: 0, Answer: [{ type: 15, TTL: 1, data: '0 .' }] }, 'MX')[0]).toMatchObject({ value: '0 .' });
    expect(parseDnsAnswer({ Status: 0 }, 'A')).toEqual([]);
    expect(parseDnsAnswer({ Status: 3 }, 'A')).toBe('missing');
    expect(() => parseDnsAnswer({ Status: 2 }, 'A')).toThrow();
    expect(() => parseDnsAnswer(null, 'A')).toThrow();
  });

  it('checks the email protection only where there is email', () => {
    const mx = [record('10 mail.a.com')];
    expect(readMail([], [], [])).toBeNull();
    expect(readMail([record('0 .')], [], [])).toBeNull();
    expect(readMail(mx, [record('v=spf1 -all')], [record('v=DMARC1; p=reject; sp=none')])).toEqual({ spf: true, dmarc: 'reject' });
    expect(readMail(mx, [record('v=spf10')], [record('v=DMARC1; sp=reject; p=none')])).toEqual({ spf: false, dmarc: 'none' });
    expect(readMail(mx, [], [record('outro')])).toEqual({ spf: false, dmarc: null });
  });
});

describe('domain', () => {
  it('finds the server of the ending, only over https', () => {
    const list = { services: [[['com', 'net'], ['https://a.example/v1']], [['kg'], ['http://b.example/']]] };
    expect(rdapServer(list, 'x.com')).toBe('https://a.example/v1/');
    expect(rdapServer(list, 'x.kg')).toBeNull();
    expect(rdapServer(list, 'x.io')).toBeNull();
    expect(() => rdapServer({}, 'x.io')).toThrow();
  });

  it('goes up from a subdomain, but never to the ending alone', () => {
    expect(domainCandidates('www.exemplo.com')).toEqual(['www.exemplo.com', 'exemplo.com']);
    expect(domainCandidates('exemplo.com')).toEqual(['exemplo.com']);
  });

  it('reads the registration without the name of the owner', () => {
    const domain = parseDomain({
      objectClassName: 'domain', ldhName: 'EXEMPLO.COM',
      events: [{ eventAction: 'registration', eventDate: '2020-01-02T00:00:00Z' }, { eventAction: 'expiration', eventDate: 'x' }],
      entities: [
        { roles: ['registrant'], vcardArray: ['vcard', [['fn', {}, 'text', 'Maria da Silva']]] },
        { roles: ['registrar'], vcardArray: ['vcard', [['version', {}, 'text', '4.0'], ['fn', {}, 'text', 'Empresa']]] },
      ],
      nameservers: [{ ldhName: 'NS1.A.COM' }], secureDNS: { delegationSigned: true },
    });
    expect(domain).toEqual({
      name: 'exemplo.com', registered: '2020-01-02T00:00:00Z', updated: null, expires: null, registrar: 'Empresa', nameservers: ['ns1.a.com'], dnssec: true,
    });
    expect(JSON.stringify(domain)).not.toContain('Maria');
    expect(parseDomain({ objectClassName: 'domain', ldhName: 'com.br' })).toBeNull();
    expect(() => parseDomain({ errorCode: 500 })).toThrow();
  });
});

describe('npm', () => {
  it('reads the name and the version', () => {
    expect(parsePackage(' react ')).toEqual({ name: 'react', version: 'latest' });
    expect(parsePackage('npm i @types/node@22.1.0')).toEqual({ name: '@types/node', version: '22.1.0' });
    expect(parsePackage('https://www.npmjs.com/package/lodash/v/4.17.15')).toEqual({ name: 'lodash', version: '4.17.15' });
    for (const wrong of ['', 'a b', '../x', '@types', 'a/b', 'x?y=1']) expect(parsePackage(wrong)).toBeNull();
  });

  it('reads the package', () => {
    expect(parseManifest({ name: 'a', version: '1.0.0', license: { type: 'MIT' }, dependencies: { b: '1' }, deprecated: 'use c' })).toEqual({
      name: 'a', version: '1.0.0', description: '', license: 'MIT', deprecated: 'use c', dependencies: 1, size: null,
    });
    expect(() => parseManifest('version not found')).toThrow();
  });

  it('adds up whole weeks, ignoring the days without data yet', () => {
    const downloads = Array.from({ length: 17 }, (_, day) => ({ day: `2026-01-${String(day + 1).padStart(2, '0')}`, downloads: day === 16 ? 0 : 10 }));
    expect(parseDownloads({ downloads })).toEqual([{ date: '2026-01-09', value: 70 }, { date: '2026-01-16', value: 70 }]);
    expect(parseDownloads({ downloads: downloads.map((day) => ({ ...day, downloads: 0 })) })).toEqual([]);
    expect(() => parseDownloads({ error: 'x' })).toThrow();
  });

  it('puts the worst flaws first and drops the withdrawn ones', () => {
    const vulns = [
      { id: 'GHSA-1', summary: 'a', database_specific: { severity: 'LOW' } },
      { id: 'GHSA-2', withdrawn: '2026-01-01' },
      { id: 'MAL-3' },
      { id: 'GHSA-4', database_specific: { severity: 'HIGH' } },
      { id: 'X-5' },
    ];
    expect(parseVulnerabilities({ vulns }).map(({ id, severity }) => `${id} ${severity}`)).toEqual(['MAL-3 malicious', 'GHSA-4 high', 'GHSA-1 low', 'X-5 unknown']);
    expect(parseVulnerabilities({})).toEqual([]);
    expect(() => parseVulnerabilities(null)).toThrow();
  });
});

describe('GitHub', () => {
  it('reads the username', () => {
    expect(parseGithubUser('https://github.com/octocat/Hello-World')).toBe('octocat');
    expect(parseGithubUser('@octo-cat')).toBe('octo-cat');
    for (const wrong of ['', 'a b', '-a', 'a--b', 'a'.repeat(40), '../users']) expect(parseGithubUser(wrong)).toBeNull();
  });

  it('counts languages and stars without the forks', () => {
    const repo = (name: string, language: string | null, stars: number, fork = false) => ({ name, language, stargazers_count: stars, fork, description: null });
    const profile = parseGithub(
      { login: 'a', created_at: '2011-01-25T18:44:36Z', type: 'User', followers: 3, public_repos: 4, avatar_url: 'https://outro.example/x.png' },
      [repo('x', 'HTML', 1), repo('y', 'Go', 5), repo('z', 'Go', 2), repo('w', 'Ruby', 99, true)],
    );
    expect(profile).toMatchObject({ avatar: null, read: 4, languages: [{ name: 'Go', count: 2 }, { name: 'HTML', count: 1 }] });
    expect(profile.repos.map(({ name }) => name)).toEqual(['y', 'z', 'x']);
    expect(() => parseGithub({ message: 'x' }, [])).toThrow();
  });
});
