import { formatDuration } from './formatDuration';

describe('formatDuration', () => {
  it('formats seconds under an hour as MM:SS', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(3599)).toBe('59:59');
  });

  it('formats an hour or more as HH:MM:SS', () => {
    expect(formatDuration(3600)).toBe('01:00:00');
    expect(formatDuration(3661)).toBe('01:01:01');
  });

  it('clamps negative input to zero', () => {
    expect(formatDuration(-5)).toBe('00:00');
  });

  it('rounds fractional seconds', () => {
    expect(formatDuration(65.6)).toBe('01:06');
  });
});
