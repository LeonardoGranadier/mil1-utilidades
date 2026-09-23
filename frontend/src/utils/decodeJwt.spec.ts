import { decodeJwt } from './decodeJwt';

// Token de exemplo (jwt.io), header {"alg":"HS256","typ":"JWT"},
// payload {"sub":"1234567890","name":"John Doe","iat":1516239022}.
const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

describe('decodeJwt', () => {
  it('decodes header and payload of a valid JWT', () => {
    const result = decodeJwt(SAMPLE_JWT);
    expect(result.ok).toBe(true);
    const ok = result as Extract<typeof result, { ok: true }>;
    expect(JSON.parse(ok.header)).toEqual({ alg: 'HS256', typ: 'JWT' });
    expect(JSON.parse(ok.payload)).toEqual({ sub: '1234567890', name: 'John Doe', iat: 1516239022 });
    expect(ok.signature).toBe('SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c');
  });

  it('rejects a string without 3 dot-separated parts', () => {
    expect(decodeJwt('not.a.jwt.token').ok).toBe(false);
    expect(decodeJwt('onlyonepart').ok).toBe(false);
  });

  it('rejects a token with corrupted base64 segments', () => {
    expect(decodeJwt('not-base64.not-base64.sig').ok).toBe(false);
  });
});
