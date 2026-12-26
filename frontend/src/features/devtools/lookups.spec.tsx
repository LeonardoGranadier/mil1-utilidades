import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getDns, getDomain, getGithubProfile, getNpmPackage } from '../../services/publicData';
import { DnsForm } from './DnsForm';
import { DomainForm } from './DomainForm';
import { GithubProfileForm } from './GithubProfileForm';
import { NpmPackageForm } from './NpmPackageForm';

vi.mock('../../services/publicData', () => ({ getDns: vi.fn(), getDomain: vi.fn(), getGithubProfile: vi.fn(), getNpmPackage: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
});

const search = async (text: string) => {
  await userEvent.clear(screen.getByRole('textbox'));
  await userEvent.type(screen.getByRole('textbox'), `${text}{Enter}`);
};
const npm = { name: 'a', version: '1.0.0', description: '', license: 'MIT', deprecated: null, dependencies: 0, size: 1500, downloads: [], vulnerabilities: [] };

it('DNS: shows the records and the email protection, and retries', async () => {
  vi.mocked(getDns).mockRejectedValueOnce(new Error('x')).mockResolvedValue({
    records: { A: [{ value: '1.2.3.4', ttl: 60 }], AAAA: [], CNAME: [], MX: [{ value: '10 mail.a.com', ttl: 60 }], NS: [], TXT: [] },
    mail: { spf: false, dmarc: 'reject' },
  });
  render(<DnsForm />);
  await search('nada');
  expect(screen.getByRole('alert')).toHaveTextContent('Digite um domínio');
  expect(getDns).not.toHaveBeenCalled();
  await search('https://a.com/x');
  await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
  expect(await screen.findByText('1.2.3.4')).toBeInTheDocument();
  expect(screen.getByText('Tem, recusa')).toBeInTheDocument();
  expect(screen.queryByText(/^AAAA:/)).not.toBeInTheDocument();
  expect(getDns).toHaveBeenLastCalledWith('a.com');
});

it('domain: explains what is free and what cannot be looked up', async () => {
  vi.mocked(getDomain).mockResolvedValueOnce('unknown').mockResolvedValueOnce('unsupported').mockResolvedValueOnce({
    name: 'a.com', registered: '2020-01-02T12:00:00Z', updated: null, expires: '2020-02-02T12:00:00Z', registrar: 'Empresa', nameservers: [], dnssec: false,
  });
  render(<DomainForm />);
  await search('livre.com');
  expect(await screen.findByText(/não está registrado/)).toBeInTheDocument();
  await search('a.io');
  expect(await screen.findByText(/não oferece a consulta/)).toBeInTheDocument();
  await search('a.com');
  expect(await screen.findByText('2 de janeiro de 2020')).toBeInTheDocument();
  expect(screen.getByText('vencido')).toBeInTheDocument();
});

it('npm: never calls a package safe when the check failed', async () => {
  vi.mocked(getNpmPackage).mockResolvedValueOnce({ ...npm, vulnerabilities: null }).mockResolvedValueOnce({
    ...npm, name: 'b', deprecated: 'use c', vulnerabilities: [{ id: 'GHSA-1', summary: 'Falha', severity: 'high' }],
  });
  render(<NpmPackageForm />);
  await search('a');
  expect(await screen.findByText('Não foi possível verificar agora.')).toBeInTheDocument();
  expect(screen.queryByText(/^Nenhuma conhecida/)).not.toBeInTheDocument();
  expect(getNpmPackage).toHaveBeenCalledWith('a', 'latest');
  await search('b@1.0.0');
  expect(await screen.findByText('Alta')).toBeInTheDocument();
  expect(screen.getByText(/use c/)).toBeInTheDocument();
});

it('GitHub: explains the limit and shows a profile', async () => {
  vi.mocked(getGithubProfile).mockResolvedValueOnce('limit').mockResolvedValueOnce({
    login: 'b', name: 'Bê', bio: '', avatar: null, organization: false, since: '2011-01-25T18:44:36Z', followers: 1234, publicRepos: 150, read: 100,
    repos: [{ name: 'x', description: 'Um projeto', language: 'Go', stars: 5 }], languages: [{ name: 'Go', count: 1 }],
  });
  render(<GithubProfileForm />);
  await search('a');
  expect(await screen.findByText(/o limite acabou/)).toBeInTheDocument();
  await search('b');
  expect(await screen.findByText('Bê')).toBeInTheDocument();
  expect(screen.getByText('1.234')).toBeInTheDocument();
  expect(screen.getByText('1 repositório')).toBeInTheDocument();
  expect(screen.getByText(/só os 100 repositórios/)).toBeInTheDocument();
});
