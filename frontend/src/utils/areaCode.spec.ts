import { parseAreaCode } from './areaCode';

it.each([
  ['19', 19],
  ['019', 19],
  ['(19) 98765-4321', 19],
  ['1932345678', 19],
  ['+55 19 98765-4321', 19],
  ['55', 55],
  ['(55) 3222-1234', 55],
  ['+55 55 3222-1234', 55],
])('reads %s', (text, ddd) => expect(parseAreaCode(text)).toBe(ddd));

it.each(['', '1', '987654321', 'abc', '19 casa', '123456789012345'])('waits or refuses: "%s"', (text) =>
  expect(parseAreaCode(text)).toBeNull(),
);
