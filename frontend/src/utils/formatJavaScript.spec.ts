import { formatJavaScript } from './formatJavaScript';

describe('formatJavaScript', () => {
  it('indents a function declaration', () => {
    const result = formatJavaScript('function f(a,b){return a+b}');
    expect(result.ok).toBe(true);
    expect((result as { ok: true; output: string }).output).toBe('function f(a, b) {\n  return a + b\n}');
  });

  it('never fails on malformed JS — js-beautify reformats best-effort', () => {
    const result = formatJavaScript('function f( {{{ not valid');
    expect(result.ok).toBe(true);
  });
});
