// Fases da Lua pelas fórmulas de Jean Meeus, "Astronomical Algorithms",
// capítulos 48 (parte iluminada) e 49 (instante das fases). ADR-114.

export type PrincipalPhase = 'new' | 'first' | 'full' | 'last';
export type MoonPhase = PrincipalPhase | 'waxingCrescent' | 'waxingGibbous' | 'waningGibbous' | 'waningCrescent';

export interface PhaseEvent {
  phase: PrincipalPhase;
  /** Instante em milissegundos (UTC). */
  time: number;
}

const PHASES: PrincipalPhase[] = ['new', 'first', 'full', 'last'];
const AFTER = { new: 'waxingCrescent', first: 'waxingGibbous', full: 'waningGibbous', last: 'waningCrescent' } as const;
const DAY = 86_400_000;
/** Dia juliano de 1970-01-01. */
const UNIX_EPOCH = 2440587.5;
/** Diferença entre o tempo dinâmico das fórmulas e o UTC, nesta época. */
const DELTA_T = 69_000;

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees: number) => Math.cos((degrees * Math.PI) / 180);

/** `index` conta quartos de ciclo desde a lua nova de 6 de janeiro de 2000. */
function phaseAt(index: number): PhaseEvent {
  const quarter = ((index % 4) + 4) % 4;
  const k = index / 4;
  const T = k / 1236.85;
  const E = 1 - 0.002516 * T - 0.0000074 * T ** 2;
  /** Anomalia do Sol, anomalia da Lua, latitude da Lua e nó ascendente. */
  const M = 2.5534 + 29.1053567 * k - 0.0000014 * T ** 2;
  const L = 201.5643 + 385.81693528 * k + 0.0107582 * T ** 2 + 0.00001238 * T ** 3;
  const F = 160.7108 + 390.67050284 * k - 0.0016118 * T ** 2 - 0.00000227 * T ** 3;
  const node = 124.7746 - 1.56375588 * k + 0.0020672 * T ** 2;

  let correction: number;
  if (quarter % 2 === 0) {
    const [a, b, c, d, e, f, g] =
      quarter === 0
        ? [-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208]
        : [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209];
    correction =
      a * sin(L) + b * E * sin(M) + c * sin(2 * L) + d * sin(2 * F) + e * E * sin(L - M) + f * E * sin(L + M) + g * E ** 2 * sin(2 * M) -
      0.00111 * sin(L - 2 * F) - 0.00057 * sin(L + 2 * F) + 0.00056 * E * sin(2 * L + M) - 0.00042 * sin(3 * L) +
      0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F) - 0.00024 * E * sin(2 * L - M) - 0.00017 * sin(node);
  } else {
    const W = 0.00306 - 0.00038 * E * cos(M) + 0.00026 * cos(L) - 0.00002 * cos(L - M) + 0.00002 * cos(L + M) + 0.00002 * cos(2 * F);
    correction =
      -0.62801 * sin(L) + 0.17172 * E * sin(M) - 0.01183 * E * sin(L + M) + 0.00862 * sin(2 * L) + 0.00804 * sin(2 * F) +
      0.00454 * E * sin(L - M) + 0.00204 * E ** 2 * sin(2 * M) - 0.0018 * sin(L - 2 * F) - 0.0007 * sin(L + 2 * F) -
      0.0004 * sin(3 * L) - 0.00034 * E * sin(2 * L - M) + 0.00032 * E * sin(M + 2 * F) + 0.00032 * E * sin(M - 2 * F) -
      0.00028 * E ** 2 * sin(L + 2 * M) + 0.00027 * E * sin(2 * L + M) - 0.00017 * sin(node) + (quarter === 1 ? W : -W);
  }
  // Os dois maiores efeitos dos planetas.
  correction += 0.000325 * sin(299.77 + 0.107408 * k - 0.009173 * T ** 2) + 0.000165 * sin(251.88 + 0.016321 * k);

  const julian = 2451550.09766 + 29.530588861 * k + 0.00015437 * T ** 2 - 0.00000015 * T ** 3 + correction;
  return { phase: PHASES[quarter], time: (julian - UNIX_EPOCH) * DAY - DELTA_T };
}

/** As próximas `count` fases principais depois de `after`. */
export function nextPhases(after: number, count: number): PhaseEvent[] {
  const quarters = Math.floor(((after / DAY + UNIX_EPOCH - 2451550.1) / 29.530588861) * 4) - 2;
  const events: PhaseEvent[] = [];
  for (let index = quarters; events.length < count; index += 1) {
    const event = phaseAt(index);
    if (event.time > after) events.push(event);
  }
  return events;
}

/** Fração iluminada do disco, de 0 a 1. */
export function moonIllumination(time: number): number {
  const T = (time / DAY + UNIX_EPOCH - 2451545) / 36525;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const L = 134.9633964 + 477198.8675055 * T;
  const angle =
    180 - D - 6.289 * sin(L) + 2.1 * sin(M) - 1.274 * sin(2 * D - L) - 0.658 * sin(2 * D) - 0.214 * sin(2 * L) - 0.11 * sin(D);
  return (1 + cos(angle)) / 2;
}

/** Fase de um dia (do início ao fim, no fuso de quem chama). As principais
 * valem só no dia em que acontecem. */
export function phaseOfDay(start: number, end: number): MoonPhase {
  const [next] = nextPhases(start - 1, 1);
  if (next.time < end) return next.phase;
  return AFTER[PHASES[(PHASES.indexOf(next.phase) + 3) % 4]];
}

/** Contorno da parte iluminada em um disco de raio 50 centrado em (50, 50),
 * vista do hemisfério sul: crescente, ela começa pela esquerda. */
export function litPath(fraction: number, waxing: boolean): string {
  const outer = waxing ? 0 : 1;
  const radius = Math.abs(1 - 2 * fraction) * 50;
  // Até a metade, a borda interna curva para o lado iluminado; depois, para o outro.
  const inner = fraction < 0.5 ? 1 - outer : outer;
  return `M50 0A50 50 0 0 ${outer} 50 100A${radius.toFixed(2)} 50 0 0 ${inner} 50 0Z`;
}
