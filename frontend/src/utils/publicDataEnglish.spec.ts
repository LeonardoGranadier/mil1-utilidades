import { companyStatusInEnglish, fuelInEnglish, holidayInEnglish, monthInEnglish, reaisInEnglish } from './publicDataEnglish';

it('translates what the public sources return in Portuguese', () => {
  expect(holidayInEnglish('Sexta-feira Santa')).toBe('Good Friday');
  expect(fuelInEnglish('Gasolina')).toBe('Gasoline');
  expect(companyStatusInEnglish('BAIXADA')).toBe('CLOSED');
  expect(monthInEnglish('dezembro de 2026')).toBe('December 2026');
  expect(monthInEnglish('março de 2027 ')).toBe('March 2027');
  expect(reaisInEnglish('R$ 1.118.233,50')).toBe('R$1,118,233.50');
  expect(reaisInEnglish('R$ 893,00')).toBe('R$893.00');
});

it('keeps unknown text as it came', () => {
  expect(holidayInEnglish('Feriado novo')).toBe('Feriado novo');
  expect(monthInEnglish('12/2026')).toBe('12/2026');
  expect(reaisInEnglish('sob consulta')).toBe('sob consulta');
});
