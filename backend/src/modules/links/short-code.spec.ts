import { generateShortCode } from './short-code.js';

describe('generateShortCode', () => {
  it('generates a code with the default length', () => {
    expect(generateShortCode()).toHaveLength(7);
  });

  it('respects a custom length', () => {
    expect(generateShortCode(10)).toHaveLength(10);
  });

  it('only uses unambiguous characters (no 0/O, 1/l/I)', () => {
    const code = generateShortCode(200);
    expect(code).not.toMatch(/[0O1lI]/);
  });

  it('generates different codes across calls (extremely unlikely to collide)', () => {
    const codes = new Set(Array.from({ length: 100 }, () => generateShortCode()));
    expect(codes.size).toBe(100);
  });
});
