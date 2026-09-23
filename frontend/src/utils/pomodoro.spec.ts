import { DEFAULT_POMODORO_CONFIG, INITIAL_POMODORO_STATE, nextPomodoroPhase, pomodoroPhaseSeconds } from './pomodoro';

describe('nextPomodoroPhase', () => {
  it('goes from work to a short break (not yet at the long-break cycle)', () => {
    expect(nextPomodoroPhase(INITIAL_POMODORO_STATE, DEFAULT_POMODORO_CONFIG)).toEqual({
      phase: 'shortBreak',
      completedWorkCycles: 1,
    });
  });

  it('goes from a short break back to work', () => {
    expect(nextPomodoroPhase({ phase: 'shortBreak', completedWorkCycles: 1 }, DEFAULT_POMODORO_CONFIG)).toEqual({
      phase: 'work',
      completedWorkCycles: 1,
    });
  });

  it('goes to a long break after completing the configured number of work cycles', () => {
    expect(nextPomodoroPhase({ phase: 'work', completedWorkCycles: 3 }, DEFAULT_POMODORO_CONFIG)).toEqual({
      phase: 'longBreak',
      completedWorkCycles: 4,
    });
  });

  it('goes from a long break back to work', () => {
    expect(nextPomodoroPhase({ phase: 'longBreak', completedWorkCycles: 4 }, DEFAULT_POMODORO_CONFIG)).toEqual({
      phase: 'work',
      completedWorkCycles: 4,
    });
  });
});

describe('pomodoroPhaseSeconds', () => {
  it('returns the configured duration in seconds for each phase', () => {
    expect(pomodoroPhaseSeconds('work', DEFAULT_POMODORO_CONFIG)).toBe(25 * 60);
    expect(pomodoroPhaseSeconds('shortBreak', DEFAULT_POMODORO_CONFIG)).toBe(5 * 60);
    expect(pomodoroPhaseSeconds('longBreak', DEFAULT_POMODORO_CONFIG)).toBe(15 * 60);
  });
});
