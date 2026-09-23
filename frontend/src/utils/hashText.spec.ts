import { hashText } from './hashText';

describe('hashText', () => {
  it('computes a known SHA-256 hash', async () => {
    expect(await hashText('hello', 'SHA-256')).toBe(
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
    );
  });

  it('computes a known SHA-1 hash', async () => {
    expect(await hashText('hello', 'SHA-1')).toBe('aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d');
  });

  it('produces different output for different algorithms on the same input', async () => {
    const sha256 = await hashText('mil1', 'SHA-256');
    const sha512 = await hashText('mil1', 'SHA-512');
    expect(sha256).not.toBe(sha512);
    expect(sha256).toHaveLength(64);
    expect(sha512).toHaveLength(128);
  });
});
