import { diffText } from './diffText';

describe('diffText', () => {
  it('marks everything as equal when the texts are identical', () => {
    const result = diffText('a\nb\nc', 'a\nb\nc');
    expect(result).toEqual({
      ok: true,
      lines: [
        { type: 'equal', text: 'a' },
        { type: 'equal', text: 'b' },
        { type: 'equal', text: 'c' },
      ],
    });
  });

  it('detects a single line changed in the middle, keeping the surrounding lines as equal', () => {
    const result = diffText('a\nb\nc', 'a\nx\nc');
    expect(result).toEqual({
      ok: true,
      lines: [
        { type: 'equal', text: 'a' },
        { type: 'removed', text: 'b' },
        { type: 'added', text: 'x' },
        { type: 'equal', text: 'c' },
      ],
    });
  });

  it('detects a line added at the end', () => {
    const result = diffText('a\nb', 'a\nb\nc');
    expect(result).toEqual({
      ok: true,
      lines: [
        { type: 'equal', text: 'a' },
        { type: 'equal', text: 'b' },
        { type: 'added', text: 'c' },
      ],
    });
  });

  it('detects a line removed from the start', () => {
    const result = diffText('a\nb\nc', 'b\nc');
    expect(result).toEqual({
      ok: true,
      lines: [
        { type: 'removed', text: 'a' },
        { type: 'equal', text: 'b' },
        { type: 'equal', text: 'c' },
      ],
    });
  });

  it('handles both texts empty', () => {
    expect(diffText('', '')).toEqual({ ok: true, lines: [{ type: 'equal', text: '' }] });
  });

  it('rejects inputs with more than 1000 lines', () => {
    const huge = Array.from({ length: 1001 }, (_, i) => `linha ${i}`).join('\n');
    const result = diffText(huge, 'a');
    expect(result).toEqual({ ok: false, error: 'Cada texto pode ter no máximo 1000 linhas.' });
  });
});
