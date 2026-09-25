import { formatHtml } from './formatHtml';

describe('formatHtml', () => {
  it('indents nested HTML', () => {
    const result = formatHtml('<div><p>oi</p></div>');
    expect(result.ok).toBe(true);
    expect((result as { ok: true; output: string }).output).toBe('<div>\n  <p>oi</p>\n</div>');
  });

  it('never fails on malformed HTML — js-beautify reformats best-effort', () => {
    const result = formatHtml('<div><p>sem fechar');
    expect(result.ok).toBe(true);
  });
});
