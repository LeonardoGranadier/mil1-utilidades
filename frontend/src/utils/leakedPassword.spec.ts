import { countInRange, sha1Hex } from './leakedPassword';

describe('leakedPassword', () => {
  it('computes the SHA-1 in upper-case hex, including non-ASCII text', async () => {
    expect(await sha1Hex('123456')).toBe('7C4A8D09CA3762AF61E59520943DC26494F8941B');
    expect(await sha1Hex('')).toBe('DA39A3EE5E6B4B0D3255BFEF95601890AFD80709');
    expect(await sha1Hex('ação')).toHaveLength(40);
  });

  it('finds the count for the exact suffix', () => {
    expect(countInRange('AAA:3\r\nBBB:1200\r\nCCC:0', 'BBB')).toBe(1200);
  });

  it('treats missing and padded (count 0) suffixes as not leaked', () => {
    expect(countInRange('AAA:3\r\nCCC:0', 'CCC')).toBe(0);
    expect(countInRange('AAA:3', 'AA')).toBe(0);
  });
});
