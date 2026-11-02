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

// ADR-089
describe('decodeBase64 variants', () => {
  it('accepts the URL-safe alphabet (- and _) and missing padding', () => {
    expect(decodeBase64('aGk_Pz8-')).toEqual({ ok: true, output: 'hi???>' });
    expect(decodeBase64('w6k')).toEqual({ ok: true, output: 'é' });
  });

  it('accepts line breaks, as in e-mail attachments', () => {
    expect(decodeBase64('b2zD\noSBt\r\ndW5kbw==')).toEqual({ ok: true, output: 'olá mundo' });
  });

  it('says when the content is a file, not text, instead of showing garbage', () => {
    expect(decodeBase64('iVBORw0KGgo=')).toEqual({
      ok: false,
      error: 'O conteúdo não é texto (parece ser um arquivo, como imagem ou PDF), por isso não dá para mostrar aqui.',
    });
  });
});
