import { isValidEmailFormat } from './emailFormat';

describe('isValidEmailFormat', () => {
  it('accepts a simple valid email', () => {
    expect(isValidEmailFormat('user@example.com')).toBe(true);
  });

  it('accepts an email with a subdomain and a plus tag', () => {
    expect(isValidEmailFormat('user+tag@mail.example.com')).toBe(true);
  });

  it('rejects a string with no @', () => {
    expect(isValidEmailFormat('userexample.com')).toBe(false);
  });

  it('rejects a string with no domain dot', () => {
    expect(isValidEmailFormat('user@example')).toBe(false);
  });

  it('rejects a string with a space', () => {
    expect(isValidEmailFormat('user name@example.com')).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(isValidEmailFormat('')).toBe(false);
  });

  it('trims surrounding whitespace before validating', () => {
    expect(isValidEmailFormat('  user@example.com  ')).toBe(true);
  });
});
