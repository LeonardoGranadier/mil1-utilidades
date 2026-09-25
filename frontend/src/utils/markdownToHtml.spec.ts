import { markdownToHtml } from './markdownToHtml';

describe('markdownToHtml', () => {
  it('converts headings and bold text', () => {
    const result = markdownToHtml('# Título\n\nTexto **negrito**.');
    expect(result.ok).toBe(true);
    expect((result as { ok: true; output: string }).output).toBe(
      '<h1>Título</h1>\n<p>Texto <strong>negrito</strong>.</p>\n',
    );
  });

  it('never fails on arbitrary text — Markdown has no strict grammar to violate', () => {
    const result = markdownToHtml('só texto solto, sem sintaxe nenhuma');
    expect(result.ok).toBe(true);
  });
});
