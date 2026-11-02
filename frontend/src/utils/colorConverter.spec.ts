import { parseColor } from './colorConverter';

describe('parseColor', () => {
  it('parses a 6-digit HEX color', () => {
    const result = parseColor('#ff0000');
    expect(result).toEqual({ ok: true, color: { hex: '#ff0000', rgb: { r: 255, g: 0, b: 0 }, hsl: { h: 0, s: 100, l: 50 } }, alphaIgnored: false });
  });

  it('parses a shorthand 3-digit HEX color', () => {
    const result = parseColor('#0f0');
    expect(result).toEqual({ ok: true, color: { hex: '#00ff00', rgb: { r: 0, g: 255, b: 0 }, hsl: { h: 120, s: 100, l: 50 } }, alphaIgnored: false });
  });

  it('parses rgb(...)', () => {
    const result = parseColor('rgb(0, 0, 255)');
    expect(result).toEqual({ ok: true, color: { hex: '#0000ff', rgb: { r: 0, g: 0, b: 255 }, hsl: { h: 240, s: 100, l: 50 } }, alphaIgnored: false });
  });

  it('parses hsl(...)', () => {
    const result = parseColor('hsl(0, 0%, 100%)');
    expect(result).toEqual({ ok: true, color: { hex: '#ffffff', rgb: { r: 255, g: 255, b: 255 }, hsl: { h: 0, s: 0, l: 100 } }, alphaIgnored: false });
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

// ADR-089: a sintaxe moderna do CSS, que o DevTools do Chrome mostra, era
// recusada; e a transparência sumia sem aviso.
describe('parseColor modern syntax and alpha', () => {
  it.each(['rgb(255 0 0)', 'rgb(255 0 0 / 50%)', 'rgba(255, 0, 0, 0.5)', 'RGB(255,0,0)', '#ff000080', '#f008', 'ff0000', 'hsl(0 100% 50%)', 'hsl(0deg 100% 50% / 0.5)'])(
    'reads %s as red',
    (input) => {
      expect(parseColor(input)).toMatchObject({ ok: true, color: { hex: '#ff0000', rgb: { r: 255, g: 0, b: 0 } } });
    },
  );

  it.each([
    ['rgb(255 0 0 / 50%)', true],
    ['rgba(255, 0, 0, 0.5)', true],
    ['#ff000080', true],
    ['rgba(255, 0, 0, 1)', false],
    ['#ff0000ff', false],
    ['rgb(255, 0, 0)', false],
  ])('flags transparency in %s: %s', (input, alphaIgnored) => {
    expect(parseColor(input)).toMatchObject({ ok: true, alphaIgnored });
  });

  it('accepts decimal hsl values', () => {
    expect(parseColor('hsl(210.5, 50.5%, 40%)')).toMatchObject({ ok: true });
  });

  it.each(['rgb(256 0 0)', 'rgb(255 0)', '#ff00f', 'hsl(361 50% 50%)', 'rgb(1, 2 3)'])('refuses %s', (input) => {
    expect(parseColor(input).ok).toBe(false);
  });
});
