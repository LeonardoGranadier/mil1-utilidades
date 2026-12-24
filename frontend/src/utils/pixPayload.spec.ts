import { buildPixPayload, crc16, normalizePixKey, type PixInput } from './pixPayload';

const base: PixInput = {
  keyType: 'random',
  key: '123e4567-e12b-12d1-a456-426655440000',
  name: 'Fulano de Tal',
  city: 'BRASILIA',
  amount: '',
  description: '',
};

function payloadOf(input: Partial<PixInput>): string {
  const result = buildPixPayload({ ...base, ...input });
  if (!result.ok) throw new Error(result.error);
  return result.payload;
}

/** Lê os campos EMV de volta, para conferir id/tamanho sem repetir a montagem. */
function parse(text: string): Record<string, string> {
  const fields: Record<string, string> = {};
  for (let i = 0; i < text.length; ) {
    const size = Number(text.slice(i + 2, i + 4));
    fields[text.slice(i, i + 2)] = text.slice(i + 4, i + 4 + size);
    i += 4 + size;
  }
  return fields;
}

describe('buildPixPayload', () => {
  it('matches the example from the Banco Central manual', () => {
    expect(payloadOf({})).toBe(
      '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D',
    );
  });

  it('computes the standard CRC16-CCITT check value', () => {
    expect(crc16('123456789')).toBe('29B1');
  });

  it('writes amount, description and accent-free name and city', () => {
    const payload = payloadOf({ amount: '1.234,50', description: 'Aluguel março', name: 'José da Conceição', city: 'São Paulo' });
    const fields = parse(payload);
    expect(fields['54']).toBe('1234.50');
    expect(fields['59']).toBe('Jose da Conceicao');
    expect(fields['60']).toBe('Sao Paulo');
    expect(parse(fields['26'])).toEqual({ '00': 'br.gov.bcb.pix', '01': base.key, '02': 'Aluguel marco' });
    expect(fields['63']).toBe(crc16(payload.slice(0, -4)));
  });

  it('cuts name at 25 and city at 15 characters', () => {
    const fields = parse(payloadOf({ name: 'A'.repeat(40), city: 'São José do Rio Preto' }));
    expect(fields['59']).toHaveLength(25);
    expect(fields['60']).toBe('Sao Jose do Rio');
  });

  it.each(['0', '-5', 'abc', '10,999', '0,001'])('refuses the amount %s', (amount) => {
    expect(buildPixPayload({ ...base, amount })).toEqual({ ok: false, error: 'amount' });
  });

  it('refuses a description that does not fit with the key', () => {
    expect(buildPixPayload({ ...base, description: 'x'.repeat(37) }).ok).toBe(true);
    expect(buildPixPayload({ ...base, description: 'x'.repeat(38) })).toEqual({ ok: false, error: 'description' });
  });

  it('requires name and city', () => {
    expect(buildPixPayload({ ...base, name: ' ' })).toEqual({ ok: false, error: 'name' });
    expect(buildPixPayload({ ...base, city: '' })).toEqual({ ok: false, error: 'city' });
  });
});

describe('normalizePixKey', () => {
  it.each([
    ['cpf', '529.982.247-25', '52998224725'],
    ['cnpj', '11.222.333/0001-81', '11222333000181'],
    ['phone', '(14) 99999-1234', '+5514999991234'],
    ['phone', '+55 14 99999-1234', '+5514999991234'],
    ['phone', '(55) 99999-1234', '+5555999991234'],
    ['email', ' Nome@Exemplo.com.br ', 'nome@exemplo.com.br'],
    ['random', '123E4567-E12B-12D1-A456-426655440000', '123e4567-e12b-12d1-a456-426655440000'],
  ] as const)('%s: %s', (type, raw, expected) => {
    expect(normalizePixKey(type, raw)).toBe(expected);
  });

  it.each([
    ['cpf', '529.982.247-26'],
    ['cpf', '14999991234x'],
    ['cnpj', '11.222.333/0001-82'],
    ['phone', '3333-1234'],
    ['phone', '(14) 3333-1234'],
    ['email', 'nome@exemplo'],
    ['random', '123e4567'],
  ] as const)('refuses %s: %s', (type, raw) => {
    expect(normalizePixKey(type, raw)).toBeNull();
  });
});
