import { normalizeNumberInput } from './normalizeNumberInput';

describe('normalizeNumberInput', () => {
  it('converts Brazilian format (thousand dot + decimal comma) to plain decimal-point', () => {
    expect(normalizeNumberInput('1.234,56')).toBe('1234.56');
  });

  it('converts a plain decimal comma with no thousand separator', () => {
    expect(normalizeNumberInput('1234,56')).toBe('1234.56');
  });

  it('leaves a number already using decimal point untouched', () => {
    expect(normalizeNumberInput('1234.56')).toBe('1234.56');
  });

  it('leaves a plain integer untouched', () => {
    expect(normalizeNumberInput('45')).toBe('45');
  });

  it('preserves a leading minus sign', () => {
    expect(normalizeNumberInput('-45,5')).toBe('-45.5');
  });

  it('trims surrounding whitespace', () => {
    expect(normalizeNumberInput('  1234  ')).toBe('1234');
  });
});
