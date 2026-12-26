import { generateGradientCss } from './gradientGenerator';

describe('generateGradientCss', () => {
  it('builds a linear-gradient with evenly spaced stops', () => {
    const result = generateGradientCss('linear', ['#ff0000', '#0000ff'], 90);
    expect(result).toEqual({ ok: true, css: 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)' });
  });

  it('spaces 3+ colors evenly', () => {
    const result = generateGradientCss('linear', ['#fff', '#888', '#000'], 0);
    expect(result).toEqual({ ok: true, css: 'linear-gradient(0deg, #fff 0%, #888 50%, #000 100%)' });
  });

  it('builds a radial-gradient without an angle', () => {
    const result = generateGradientCss('radial', ['#ff0000', '#0000ff'], 0);
    expect(result).toEqual({ ok: true, css: 'radial-gradient(circle, #ff0000 0%, #0000ff 100%)' });
  });

  it('rejects fewer than 2 colors', () => {
    expect(generateGradientCss('linear', ['#fff'], 0).ok).toBe(false);
  });

  it('rejects more than 6 colors', () => {
    const colors = Array.from({ length: 7 }, () => '#ffffff');
    expect(generateGradientCss('linear', colors, 0).ok).toBe(false);
  });

  it('rejects an invalid color', () => {
    const result = generateGradientCss('linear', ['#ff0000', 'not-a-color'], 0);
    expect(result).toEqual({ ok: false, error: '"not-a-color" não é uma cor HEX válida (ex.: #ff0000).', invalidColor: 'not-a-color' });
  });
});
