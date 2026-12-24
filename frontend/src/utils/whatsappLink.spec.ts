import { buildWhatsappLink, normalizeWhatsappNumber } from './whatsappLink';

describe('normalizeWhatsappNumber', () => {
  it.each([
    ['(14) 99999-1234', '5514999991234'],
    ['014 99999-1234', '5514999991234'],
    ['5514999991234', '5514999991234'],
    ['+55 14 99999-1234', '5514999991234'],
    ['(55) 99999-1234', '5555999991234'],
    ['(14) 3333-1234', '551433331234'],
    ['+351 912 345 678', '351912345678'],
    ['+1 (202) 555-0123', '12025550123'],
  ])('%s', (raw, expected) => {
    expect(normalizeWhatsappNumber(raw)).toBe(expected);
  });

  it.each(['', '99999-1234', '(10) 99999-1234', '(14) 89999-1234', 'abc', '+123', '+55 14 999'])('refuses "%s"', (raw) => {
    expect(normalizeWhatsappNumber(raw)).toBeNull();
  });
});

describe('buildWhatsappLink', () => {
  it('encodes accents, line breaks, & and emoji', () => {
    const message = 'Olá! Preço & prazo?\nObrigado 😀';
    const link = buildWhatsappLink('14999991234', message)!;
    expect(link.startsWith('https://wa.me/5514999991234?text=')).toBe(true);
    expect(new URL(link).searchParams.get('text')).toBe(message);
  });

  it('leaves the text out when there is no message', () => {
    expect(buildWhatsappLink('14999991234', '  ')).toBe('https://wa.me/5514999991234');
  });

  it('does not throw with half an emoji', () => {
    expect(buildWhatsappLink('14999991234', 'oi \ud83d')).toBe('https://wa.me/5514999991234?text=oi%20');
  });

  it('returns null for an invalid number', () => {
    expect(buildWhatsappLink('123', 'oi')).toBeNull();
  });
});
