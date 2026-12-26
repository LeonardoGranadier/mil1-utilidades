import { parseMediaTime } from './media-time.js';

describe('parseMediaTime', () => {
  it.each([
    ['0', 0],
    [' 90 ', 90],
    ['1,5', 1.5],
    ['1.5', 1.5],
    ['1:30', 90],
    ['75:00', 4500],
    ['01:02:03.5', 3723.5],
  ])('reads "%s"', (text, seconds) => {
    expect(parseMediaTime(text)).toBe(seconds);
  });

  it.each(['', 'abc', '-1', '1:75', '1:60:00', '1e3', '10 -f', '1:2:3:4', '1,2,3'])('refuses "%s"', (text) => {
    expect(parseMediaTime(text)).toBeNull();
  });
});
