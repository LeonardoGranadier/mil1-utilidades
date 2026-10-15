import { getCategoryAccent, hexToRgba } from './categoryAccents';

describe('getCategoryAccent', () => {
  it('returns the mapped color for a known category', () => {
    expect(getCategoryAccent('links')).toBe('#00ff41');
  });

  it('falls back to the default accent for an unknown category', () => {
    expect(getCategoryAccent('categoria-inexistente')).toBe('#00ff41');
  });
});

describe('hexToRgba', () => {
  it('converts a hex color to an rgba string with the given alpha', () => {
    expect(hexToRgba('#22d3ee', 0.5)).toBe('rgba(34, 211, 238, 0.5)');
  });
});
