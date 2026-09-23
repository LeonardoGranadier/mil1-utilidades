import { decodeBase64, encodeBase64 } from './base64';

describe('base64', () => {
  it('encodes plain ASCII text', () => {
    expect(encodeBase64('hello')).toEqual({ ok: true, output: 'aGVsbG8=' });
  });

  it('round-trips UTF-8 text with accents/emoji', () => {
    const original = 'Olá, mundo! 🚀';
    const encoded = encodeBase64(original);
    expect(encoded.ok).toBe(true);
    expect(decodeBase64((encoded as { ok: true; output: string }).output)).toEqual({ ok: true, output: original });
  });

  it('decodes valid Base64', () => {
    expect(decodeBase64('aGVsbG8=')).toEqual({ ok: true, output: 'hello' });
  });

  it('returns an error for invalid Base64', () => {
    const result = decodeBase64('not-valid-base64!!!');
    expect(result.ok).toBe(false);
  });
});
