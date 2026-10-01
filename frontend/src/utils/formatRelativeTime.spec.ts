import { formatRelativeTime } from './formatRelativeTime';

const NOW = 1_000_000_000;

describe('formatRelativeTime', () => {
  it('shows "agora" for under a minute', () => {
    expect(formatRelativeTime(NOW - 30_000, NOW)).toBe('agora');
    expect(formatRelativeTime(NOW, NOW)).toBe('agora');
  });

  it('shows minutes for under an hour', () => {
    expect(formatRelativeTime(NOW - 5 * 60_000, NOW)).toBe('há 5 min');
    expect(formatRelativeTime(NOW - 59 * 60_000, NOW)).toBe('há 59 min');
  });

  it('shows hours for under a day', () => {
    expect(formatRelativeTime(NOW - 3 * 3_600_000, NOW)).toBe('há 3h');
    expect(formatRelativeTime(NOW - 23 * 3_600_000, NOW)).toBe('há 23h');
  });

  it('shows "ontem" for 1-2 days', () => {
    expect(formatRelativeTime(NOW - 25 * 3_600_000, NOW)).toBe('ontem');
  });

  it('shows days for 2+ days', () => {
    expect(formatRelativeTime(NOW - 5 * 86_400_000, NOW)).toBe('há 5 dias');
  });

  it('shows the English equivalents when language is "en" (ADR-067)', () => {
    expect(formatRelativeTime(NOW, NOW, 'en')).toBe('now');
    expect(formatRelativeTime(NOW - 5 * 60_000, NOW, 'en')).toBe('5 min ago');
    expect(formatRelativeTime(NOW - 3 * 3_600_000, NOW, 'en')).toBe('3h ago');
    expect(formatRelativeTime(NOW - 25 * 3_600_000, NOW, 'en')).toBe('yesterday');
    expect(formatRelativeTime(NOW - 5 * 86_400_000, NOW, 'en')).toBe('5 days ago');
  });
});
