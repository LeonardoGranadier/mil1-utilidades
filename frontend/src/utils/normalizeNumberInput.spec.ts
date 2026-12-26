import { normalizeNumberInput, parseNumberInput } from './normalizeNumberInput';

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

  // ADR-080: "0.125" é decimal, não 125.
  it('never reads a group with a leading zero as thousands', () => {
    expect(normalizeNumberInput('0.125')).toBe('0.125');
    expect(normalizeNumberInput('0.500')).toBe('0.500');
  });
});

describe('parseNumberInput', () => {
  it('parses Brazilian and decimal-point formats', () => {
    expect(parseNumberInput('1.000')).toBe(1000);
    expect(parseNumberInput('49,90')).toBe(49.9);
    expect(parseNumberInput('1.234,56')).toBe(1234.56);
    expect(parseNumberInput('1.99')).toBe(1.99);
    expect(parseNumberInput(',5')).toBe(0.5);
    expect(parseNumberInput('-3')).toBe(-3);
  });

  it('returns NaN for anything that is not a plain number', () => {
    for (const raw of ['', ' ', 'abc', '1e3', '0x10', 'Infinity', '1,234,567', '1.2.3', '10 mil']) {
      expect(parseNumberInput(raw)).toBeNaN();
    }
  });
});

describe('parseNumberInput with the site in English', () => {
  beforeEach(() => localStorage.setItem('mil1:language', 'en'));
  afterEach(() => localStorage.clear());

  it.each([
    ['1,000', 1000],
    ['1,234.56', 1234.56],
    ['2,500,000', 2500000],
    ['1.000', 1],
    ['49.90', 49.9],
    ['49,90', 49.9],
    ['1.234,56', 1234.56],
    ['0,125', 0.125],
  ])('reads %s as %d', (typed, value) => expect(parseNumberInput(typed)).toBe(value));
});
