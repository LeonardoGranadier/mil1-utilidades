import { formatCnpj, formatCpf, generateFakeCpf, validateCnpj, validateCpf, validateCpfOrCnpj } from './cpfCnpj';

describe('validateCpf', () => {
  it('accepts a valid CPF (digits calculated from the official mod-11 algorithm)', () => {
    expect(validateCpf('12345678909')).toBe(true);
    expect(validateCpf('98765432100')).toBe(true);
  });

  it('accepts a valid CPF formatted with dots and dash', () => {
    expect(validateCpf('123.456.789-09')).toBe(true);
  });

  it('rejects a CPF with a wrong check digit', () => {
    expect(validateCpf('12345678900')).toBe(false);
  });

  it('rejects a CPF with all repeated digits (passes the checksum by coincidence, never a real CPF)', () => {
    expect(validateCpf('11111111111')).toBe(false);
    expect(validateCpf('00000000000')).toBe(false);
  });

  it('rejects a string with the wrong length', () => {
    expect(validateCpf('123456789')).toBe(false);
  });
});

describe('validateCnpj', () => {
  it('accepts a valid CNPJ (digits calculated from the official mod-11 algorithm)', () => {
    expect(validateCnpj('12345678000195')).toBe(true);
    expect(validateCnpj('11122233000183')).toBe(true);
  });

  it('accepts a valid CNPJ formatted with dots, slash and dash', () => {
    expect(validateCnpj('12.345.678/0001-95')).toBe(true);
  });

  it('rejects a CNPJ with a wrong check digit', () => {
    expect(validateCnpj('12345678000199')).toBe(false);
  });

  it('rejects a CNPJ with all repeated digits', () => {
    expect(validateCnpj('11111111111111')).toBe(false);
  });
});

describe('formatCpf / formatCnpj', () => {
  it('formats an 11-digit string as CPF', () => {
    expect(formatCpf('12345678909')).toBe('123.456.789-09');
  });

  it('formats a 14-digit string as CNPJ', () => {
    expect(formatCnpj('12345678000195')).toBe('12.345.678/0001-95');
  });
});

describe('validateCpfOrCnpj', () => {
  it('detects and validates a CPF by length (11 digits)', () => {
    expect(validateCpfOrCnpj('123.456.789-09')).toEqual({
      kind: 'cpf',
      valid: true,
      formatted: '123.456.789-09',
      digits: '12345678909',
    });
  });

  it('detects and validates a CNPJ by length (14 digits)', () => {
    expect(validateCpfOrCnpj('12.345.678/0001-95')).toEqual({
      kind: 'cnpj',
      valid: true,
      formatted: '12.345.678/0001-95',
      digits: '12345678000195',
    });
  });

  it('returns kind null for a length that is neither 11 nor 14 digits', () => {
    const result = validateCpfOrCnpj('123');
    expect(result.kind).toBeNull();
    expect(result.valid).toBe(false);
  });
});

describe('generateFakeCpf', () => {
  it('always generates an 11-digit string that passes validateCpf (repeated to catch flakiness from randomness)', () => {
    for (let i = 0; i < 50; i++) {
      const cpf = generateFakeCpf();
      expect(cpf).toHaveLength(11);
      expect(validateCpf(cpf)).toBe(true);
    }
  });
});

describe('CNPJ with letters (since July 2026)', () => {
  it('validates the official example', () => {
    expect(validateCpfOrCnpj('12.ABC.345/01DE-35')).toEqual({ kind: 'cnpj', valid: true, formatted: '12.ABC.345/01DE-35', digits: '12ABC34501DE35' });
    expect(validateCpfOrCnpj('cnpj: 12abc34501de35').valid).toBe(true);
    expect(validateCpfOrCnpj('12.ABC.345/01DE-36').valid).toBe(false);
  });

  it('does not accept letters as check digits or in a CPF', () => {
    expect(validateCpfOrCnpj('12ABC34501DEAB').kind).toBeNull();
    expect(validateCpfOrCnpj('CPF 123.456.789-09')).toMatchObject({ kind: 'cpf', valid: true });
  });
});
