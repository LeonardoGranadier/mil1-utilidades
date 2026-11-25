import { isBlockedRedirectTarget } from './validate-redirect-target.js';

describe('isBlockedRedirectTarget', () => {
  it('allows normal public URLs', () => {
    expect(isBlockedRedirectTarget('https://example.com')).toBe(false);
    expect(isBlockedRedirectTarget('http://example.com/path?query=1')).toBe(false);
    expect(isBlockedRedirectTarget('https://8.8.8.8/')).toBe(false); // IP pública (DNS do Google)
  });

  it('blocks localhost', () => {
    expect(isBlockedRedirectTarget('http://localhost/')).toBe(true);
    expect(isBlockedRedirectTarget('http://LOCALHOST:3000/')).toBe(true);
  });

  // ADR-095: a RFC 6761 reserva `localhost` e TODOS os seus subdomínios para o
  // loopback. Um pentest automatizado criou um link para `http://admin.localhost/`
  // (resolve para ::1) porque a checagem antiga só cobria o nome exato.
  it('blocks any .localhost subdomain (RFC 6761)', () => {
    expect(isBlockedRedirectTarget('http://admin.localhost/')).toBe(true);
    expect(isBlockedRedirectTarget('http://foo.bar.localhost/')).toBe(true);
    expect(isBlockedRedirectTarget('http://API.LOCALHOST/path')).toBe(true);
  });

  // Não confundir com um domínio público que apenas CONTÉM "localhost": só o
  // rótulo final `.localhost` é reservado. `localhost.evil.com` é público.
  it('does not block a public domain that merely contains the word localhost', () => {
    expect(isBlockedRedirectTarget('http://localhost.evil.example.com/')).toBe(false);
    expect(isBlockedRedirectTarget('http://notlocalhost.com/')).toBe(false);
  });

  it('blocks IPv4 loopback and private ranges', () => {
    expect(isBlockedRedirectTarget('http://127.0.0.1/')).toBe(true);
    expect(isBlockedRedirectTarget('http://127.1.2.3/')).toBe(true);
    expect(isBlockedRedirectTarget('http://10.0.0.5/')).toBe(true);
    expect(isBlockedRedirectTarget('http://172.16.0.1/')).toBe(true);
    expect(isBlockedRedirectTarget('http://172.31.255.255/')).toBe(true);
    expect(isBlockedRedirectTarget('http://192.168.1.1/')).toBe(true);
    expect(isBlockedRedirectTarget('http://0.0.0.0/')).toBe(true);
  });

  it('blocks IPv4 link-local, incluindo o serviço de metadata de cloud', () => {
    expect(isBlockedRedirectTarget('http://169.254.169.254/latest/meta-data/')).toBe(true);
    expect(isBlockedRedirectTarget('http://169.254.1.1/')).toBe(true);
  });

  it('does not block a public IPv4 that merely resembles a private one in one octet', () => {
    expect(isBlockedRedirectTarget('http://172.32.0.1/')).toBe(false); // fora de 172.16.0.0/12
    expect(isBlockedRedirectTarget('http://172.15.255.255/')).toBe(false);
  });

  it('blocks IPv6 loopback, unspecified, link-local e unique local address', () => {
    expect(isBlockedRedirectTarget('http://[::1]/')).toBe(true);
    expect(isBlockedRedirectTarget('http://[::]/')).toBe(true);
    expect(isBlockedRedirectTarget('http://[fe80::1]/')).toBe(true);
    expect(isBlockedRedirectTarget('http://[fc00::1]/')).toBe(true);
    expect(isBlockedRedirectTarget('http://[fd12:3456::1]/')).toBe(true);
  });

  it('blocks a private/loopback IPv4 embedded in an IPv6 (::ffff:a.b.c.d), in both spellings', () => {
    expect(isBlockedRedirectTarget('http://[::ffff:127.0.0.1]/')).toBe(true);
    expect(isBlockedRedirectTarget('http://[::ffff:7f00:1]/')).toBe(true);
    expect(isBlockedRedirectTarget('http://[::ffff:192.168.0.1]/')).toBe(true);
    expect(isBlockedRedirectTarget('http://[::ffff:a9fe:a9fe]/')).toBe(true); // 169.254.169.254
    expect(isBlockedRedirectTarget('http://[::FFFF:10.0.0.1]/')).toBe(true);
  });

  it('allows a public IPv4 embedded in an IPv6', () => {
    expect(isBlockedRedirectTarget('http://[::ffff:8.8.8.8]/')).toBe(false);
  });

  it('allows a normal public IPv6', () => {
    expect(isBlockedRedirectTarget('http://[2001:4860:4860::8888]/')).toBe(false); // DNS público do Google
  });

  it('blocks a malformed URL', () => {
    expect(isBlockedRedirectTarget('não é uma url')).toBe(true);
  });
});
