export type PomodoroPhase = 'work' | 'shortBreak' | 'longBreak';

export interface PomodoroConfig {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  cyclesBeforeLongBreak: number;
}

export const DEFAULT_POMODORO_CONFIG: PomodoroConfig = {
  workMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  cyclesBeforeLongBreak: 4,
};

export interface PomodoroState {
  phase: PomodoroPhase;
  completedWorkCycles: number;
}

export const INITIAL_POMODORO_STATE: PomodoroState = { phase: 'work', completedWorkCycles: 0 };

/** Decide a próxima fase quando o tempo de uma fase chega a zero — depois
 * do trabalho vem uma pausa (curta, ou longa a cada N ciclos); depois de
 * qualquer pausa volta pro trabalho. Lógica separada do timer em si
 * (contagem regressiva real fica no componente, via `setInterval`) pra
 * poder testar as regras de transição sem precisar de temporizador. */
export function nextPomodoroPhase(state: PomodoroState, config: PomodoroConfig): PomodoroState {
  if (state.phase === 'work') {
    const completedWorkCycles = state.completedWorkCycles + 1;
    const phase = completedWorkCycles % config.cyclesBeforeLongBreak === 0 ? 'longBreak' : 'shortBreak';
    return { phase, completedWorkCycles };
  }
  return { phase: 'work', completedWorkCycles: state.completedWorkCycles };
}

export function pomodoroPhaseSeconds(phase: PomodoroPhase, config: PomodoroConfig): number {
  const minutes = phase === 'work' ? config.workMinutes : phase === 'shortBreak' ? config.shortBreakMinutes : config.longBreakMinutes;
  return minutes * 60;
}
