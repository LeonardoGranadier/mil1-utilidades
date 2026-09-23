import { decodeUrlText, encodeUrlText } from './urlEncode';

describe('urlEncode', () => {
  it('encodes special characters', () => {
    expect(encodeUrlText('a b/c?d=e&f')).toEqual({ ok: true, output: 'a%20b%2Fc%3Fd%3De%26f' });
  });

  it('decodes back to the original text', () => {
    expect(decodeUrlText('a%20b%2Fc%3Fd%3De%26f')).toEqual({ ok: true, output: 'a b/c?d=e&f' });
  });

  it('returns an error for a malformed percent-sequence', () => {
    const result = decodeUrlText('100% off %');
    expect(result.ok).toBe(false);
  });
});
