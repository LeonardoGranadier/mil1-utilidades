export interface RatePoint {
  /** `AAAA-MM-DD` */
  date: string;
  value: number;
}

export const PERIODS = { '1m': 1, '6m': 6, '1y': 12, '5y': 60, '10y': 120 } as const;
export type Period = keyof typeof PERIODS;

/** Data de `period` atrás. No fim do mês, recua para um dia que exista. */
export function periodStart(period: Period, today: Date): string {
  const first = new Date(Date.UTC(today.getFullYear(), today.getMonth() - PERIODS[period], 1));
  const lastDay = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(today.getDate(), lastDay));
  return first.toISOString().slice(0, 10);
}

export function parseRateHistory(raw: unknown): RatePoint[] {
  const rates = (raw as { rates?: Record<string, { BRL?: unknown }> } | null)?.rates;
  if (!rates || typeof rates !== 'object') throw new Error('Unexpected rates format');
  const points = Object.entries(rates)
    .flatMap(([date, { BRL }]) => (typeof BRL === 'number' && BRL > 0 ? [{ date, value: BRL }] : []))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (points.length < 2) throw new Error('Not enough rates');
  return points;
}

export function summarize(points: RatePoint[]) {
  const first = points[0];
  const last = points[points.length - 1];
  return {
    first,
    last,
    change: (last.value / first.value - 1) * 100,
    lowest: points.reduce((best, point) => (point.value < best.value ? point : best)),
    highest: points.reduce((best, point) => (point.value > best.value ? point : best)),
  };
}

/** Valores redondos para o eixo, que cobrem de `min` a `max`. */
export function axisTicks(min: number, max: number, target = 4): number[] {
  const rough = (max - min || max * 0.01) / target;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= rough)!;
  const from = Math.floor(min / step + 1e-9);
  const to = Math.ceil(max / step - 1e-9);
  return Array.from({ length: Math.max(to - from, 1) + 1 }, (_, index) => Number(((from + index) * step).toPrecision(10)));
}

/** Última cotação de cada mês; ou de cada ano, se passar de 24 meses. */
export function tableRows(points: RatePoint[]): RatePoint[] {
  const last = (length: number) => [...new Map(points.map((point) => [point.date.slice(0, length), point])).values()];
  const monthly = last(7);
  return monthly.length > 24 ? last(4) : monthly.length < 4 ? points : monthly;
}
