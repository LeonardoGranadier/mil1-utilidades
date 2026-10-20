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

  // ADR-079: "1.000" é mil no formato brasileiro, não 1,000.
  it('reads dots grouping exactly 3 digits (no comma) as Brazilian thousands', () => {
    expect(normalizeNumberInput('1.000')).toBe('1000');
    expect(normalizeNumberInput('2.500.000')).toBe('2500000');
    expect(normalizeNumberInput('-1.500')).toBe('-1500');
  });

  it('keeps a dot that is not a 3-digit grouping as the decimal point', () => {
    expect(normalizeNumberInput('1.5')).toBe('1.5');
    expect(normalizeNumberInput('12.34')).toBe('12.34');
    expect(normalizeNumberInput('1234.567')).toBe('1234.567');
  });
});
