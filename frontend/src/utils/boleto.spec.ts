import { digitsOnly, mod10, mod11Arrecadacao, mod11Bancario, parseBoletoBarcode } from './boleto';

// Exemplos publicados (código de barras ↔ linha digitável conhecidos), não
// gerados por este código — os DVs batendo é o que valida o algoritmo.
const BANCARIO = '00193373700000001000500940144816060680935031';
const ARRECADACAO = '83620000000667800481001809756573100158963608';

describe('parseBoletoBarcode (ADR-087)', () => {
  it('turns a bank boleto barcode into its 47-digit digitable line', () => {
    expect(parseBoletoBarcode(BANCARIO)).toEqual({
      kind: 'bancario',
      barcode: BANCARIO,
      digitableLine: '00190.50095 40144.816069 06809.350314 3 37370000000100',
      bankCode: '001',
      amount: 1,
    });
    expect(digitsOnly(parseBoletoBarcode(BANCARIO)!.digitableLine)).toHaveLength(47);
  });

  it('turns a utility-bill (arrecadação) barcode into its 48-digit line', () => {
    const boleto = parseBoletoBarcode(ARRECADACAO);
    expect(boleto).toEqual({
      kind: 'arrecadacao',
      barcode: ARRECADACAO,
      digitableLine: '83620000000-5 66780048100-0 18097565731-3 00158963608-1',
      amount: 66.78,
    });
    expect(digitsOnly(boleto!.digitableLine)).toHaveLength(48);
  });

  it('rejects any single changed digit (DV check) instead of producing a wrong line', () => {
    for (const code of [BANCARIO, ARRECADACAO]) {
      for (let i = 0; i < code.length; i++) {
        const changed = code.slice(0, i) + ((Number(code[i]) + 1) % 10) + code.slice(i + 1);
        expect(parseBoletoBarcode(changed)).toBeNull();
      }
    }
  });

  it('rejects anything that is not 44 digits', () => {
    expect(parseBoletoBarcode(BANCARIO.slice(1))).toBeNull();
    expect(parseBoletoBarcode(BANCARIO + '0')).toBeNull();
    expect(parseBoletoBarcode('7891234567895')).toBeNull(); // EAN-13
    expect(parseBoletoBarcode(`${BANCARIO.slice(0, 43)}a`)).toBeNull();
  });

  it('rejects an arrecadação code with an unknown value identifier (3rd digit)', () => {
    // 3º dígito 2: não é 6, 7, 8 nem 9.
    expect(parseBoletoBarcode('82620000000667800481001809756573100158963608')).toBeNull();
  });

  it('hides the amount when it is zero (bank boleto without a fixed value)', () => {
    // Mesmo campo livre, valor zerado e DV geral recalculado.
    const body = '0019' + '3737' + '0000000000' + BANCARIO.slice(19);
    const zeroValue = body.slice(0, 4) + mod11Bancario(body) + body.slice(4);
    expect(parseBoletoBarcode(zeroValue)).toMatchObject({ kind: 'bancario', amount: null });
  });
});

describe('check digit helpers', () => {
  it('mod10 sums the digits of two-digit products', () => {
    expect(mod10('001905009')).toBe(5);
    expect(mod10('4014481606')).toBe(9);
    expect(mod10('0680935031')).toBe(4);
  });

  it('mod11 (bank) maps 0, 10 and 11 to 1; mod11 (arrecadação) maps remainder 0/1 to 0', () => {
    expect(mod11Bancario('0019373700000001000500940144816060680935031')).toBe(3);
    expect(mod11Bancario('0')).toBe(1); // 11 - 0 = 11 → 1
    expect(mod11Arrecadacao('0')).toBe(0); // resto 0 → 0
  });
});
