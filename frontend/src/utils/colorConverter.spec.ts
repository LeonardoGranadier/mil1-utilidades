import { parseColor } from './colorConverter';

describe('parseColor', () => {
  it('parses a 6-digit HEX color', () => {
    const result = parseColor('#ff0000');
    expect(result).toEqual({ ok: true, color: { hex: '#ff0000', rgb: { r: 255, g: 0, b: 0 }, hsl: { h: 0, s: 100, l: 50 } } });
  });

  it('parses a shorthand 3-digit HEX color', () => {
    const result = parseColor('#0f0');
    expect(result).toEqual({ ok: true, color: { hex: '#00ff00', rgb: { r: 0, g: 255, b: 0 }, hsl: { h: 120, s: 100, l: 50 } } });
  });

  it('parses rgb(...)', () => {
    const result = parseColor('rgb(0, 0, 255)');
    expect(result).toEqual({ ok: true, color: { hex: '#0000ff', rgb: { r: 0, g: 0, b: 255 }, hsl: { h: 240, s: 100, l: 50 } } });
  });

  it('parses hsl(...)', () => {
    const result = parseColor('hsl(0, 0%, 100%)');
    expect(result).toEqual({ ok: true, color: { hex: '#ffffff', rgb: { r: 255, g: 255, b: 255 }, hsl: { h: 0, s: 0, l: 100 } } });
  });

  it('round-trips a gray color (0 saturation) without NaN', () => {
    const result = parseColor('#808080');
    expect(result.ok).toBe(true);
    const ok = result as Extract<typeof result, { ok: true }>;
    expect(ok.color.hsl.s).toBe(0);
    expect(Number.isNaN(ok.color.hsl.h)).toBe(false);
  });

  it('rejects an out-of-range value', () => {
    expect(parseColor('rgb(300, 0, 0)').ok).toBe(false);
    expect(parseColor('hsl(400, 0%, 0%)').ok).toBe(false);
  });

  it('rejects an unrecognized format', () => {
    expect(parseColor('not-a-color').ok).toBe(false);
  });
});
