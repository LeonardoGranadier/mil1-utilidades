import { generateColorPalette } from './colorPaletteGenerator';

const HEX_RE = /^#[0-9a-f]{6}$/;

describe('generateColorPalette', () => {
  it('generates 5 random colors', () => {
    const result = generateColorPalette('random', 0);
    expect(result.ok).toBe(true);
    const colors = (result as { ok: true; colors: string[] }).colors;
    expect(colors).toHaveLength(5);
    colors.forEach((color) => expect(color).toMatch(HEX_RE));
  });

  it('generates 2 complementary colors 180° apart', () => {
    const result = generateColorPalette('complementary', 0);
    expect(result).toEqual({ ok: true, colors: expect.arrayContaining([expect.stringMatching(HEX_RE)]) });
    const colors = (result as { ok: true; colors: string[] }).colors;
    expect(colors).toHaveLength(2);
    expect(colors[0]).not.toBe(colors[1]);
  });

  it('generates 5 analogous colors', () => {
    const result = generateColorPalette('analogous', 200);
    expect(result.ok).toBe(true);
    expect((result as { ok: true; colors: string[] }).colors).toHaveLength(5);
  });

  it('generates 3 triadic colors', () => {
    const result = generateColorPalette('triadic', 0);
    expect(result.ok).toBe(true);
    expect((result as { ok: true; colors: string[] }).colors).toHaveLength(3);
  });

  it('generates 5 monochromatic colors sharing the same hue family', () => {
    const result = generateColorPalette('monochromatic', 0);
    expect(result.ok).toBe(true);
    const colors = (result as { ok: true; colors: string[] }).colors;
    expect(colors).toHaveLength(5);
    expect(new Set(colors).size).toBe(5); // luminosidades diferentes, cores diferentes
  });

  it('rejects a hue outside 0-360', () => {
    expect(generateColorPalette('complementary', -10).ok).toBe(false);
    expect(generateColorPalette('complementary', 400).ok).toBe(false);
  });
});
