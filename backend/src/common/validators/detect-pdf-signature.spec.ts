import { isPdfSignature } from './detect-pdf-signature.js';

describe('isPdfSignature', () => {
  it('accepts a buffer starting with %PDF-', () => {
    expect(isPdfSignature(Buffer.from('%PDF-1.7\n%âãÏÓ\n...', 'utf-8'))).toBe(true);
  });

  it('rejects a plain text file, even if named .pdf', () => {
    expect(isPdfSignature(Buffer.from('isto não é um PDF', 'utf-8'))).toBe(false);
  });

  it('rejects a truncated/partial signature', () => {
    expect(isPdfSignature(Buffer.from('%PD', 'ascii'))).toBe(false);
  });

  it('rejects an empty buffer', () => {
    expect(isPdfSignature(Buffer.alloc(0))).toBe(false);
  });
});
