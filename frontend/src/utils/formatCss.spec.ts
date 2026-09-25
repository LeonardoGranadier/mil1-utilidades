import { formatCss } from './formatCss';

describe('formatCss', () => {
  it('indents a CSS rule', () => {
    const result = formatCss('a{color:red;font-size:10px}');
    expect(result.ok).toBe(true);
    expect((result as { ok: true; output: string }).output).toBe('a {\n  color: red;\n  font-size: 10px\n}');
  });

  it('never fails on malformed CSS — js-beautify reformats best-effort', () => {
    const result = formatCss('a{color:red');
    expect(result.ok).toBe(true);
  });
});
