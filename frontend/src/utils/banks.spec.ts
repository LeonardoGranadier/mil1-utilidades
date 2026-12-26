import { parseBanks, searchBanks } from './banks';

const banks = parseBanks([
  { code: 341, ispb: '60701190', name: 'ITAÚ', fullName: 'ITAÚ UNIBANCO S.A.' },
  { code: null, ispb: '00038121', name: 'Selic', fullName: 'Banco Central do Brasil - Selic' },
  { code: 1, ispb: '00000000', name: 'BB', fullName: 'Banco do Brasil S.A.' },
  { code: 260, ispb: '18236120', name: 'NU', fullName: 'NU PAGAMENTOS S.A.' },
  { code: 29, ispb: '33885724', name: 'ITAÚ C', fullName: 'Banco Itaú Consignado S.A.' },
]);
const codes = (query: string) => searchBanks(banks, query).map(({ code }) => code);

it('keeps only what has a code, padded and in order', () => {
  expect(banks.map(({ code }) => code)).toEqual(['001', '029', '260', '341']);
  expect(() => parseBanks({ message: 'x' })).toThrow();
  expect(() => parseBanks([])).toThrow();
});

it('finds by name, nickname, code and ISPB', () => {
  expect(codes('itau')).toEqual(['341', '029']);
  expect(codes('NUBANK')).toEqual(['260']);
  expect(codes('banco brasil')).toEqual(['001']);
  expect(codes('1')).toEqual(['001']);
  expect(codes('001')).toEqual(['001']);
  expect(codes('18236120')).toEqual(['260']);
  expect(codes('xyz')).toEqual([]);
  expect(codes(' ')).toEqual(['001', '341', '260']);
});
