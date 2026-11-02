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

// ADR-090: JSX saía quebrado ("< div className = \"a\" >").
describe('formatJavaScript with JSX', () => {
  it('keeps JSX intact', () => {
    expect(formatJavaScript('const el=<div className="a">{x}</div>;')).toEqual({ ok: true, output: 'const el = <div className="a">{x}</div>;' });
  });

  it('still formats comparisons as before', () => {
    expect(formatJavaScript('if(a<b&&c>d){x=1}')).toEqual({ ok: true, output: 'if (a < b && c > d) {\n  x = 1\n}' });
  });
});
