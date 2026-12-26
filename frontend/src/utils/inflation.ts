export type IndexId = 'ipca' | 'igpm';

export interface MonthlyRate {
  /** `AAAA-MM` */
  month: string;
  /** Variação do mês, em %. */
  rate: number;
}

export interface InflationResult {
  corrected: number;
  /** Variação acumulada no período, em %. */
  accumulated: number;
  /** Último mês com índice divulgado. */
  lastMonth: string;
  /** Acumulado dos 12 meses mais recentes, em %. */
  last12Months: number;
}

/** O real começou em julho de 1994. Antes disso, seria preciso converter
 * moeda também, e o resultado enganaria. */
export const FIRST_MONTH = '1994-07';

export function parseIndexSeries(raw: unknown): MonthlyRate[] {
  if (!Array.isArray(raw)) throw new Error('Unexpected series format');
  const series = raw.map((row: { data?: unknown; valor?: unknown }) => {
    const date = /^\d{2}\/(\d{2})\/(\d{4})$/.exec(String(row?.data));
    const rate = Number.parseFloat(String(row?.valor));
    if (!date || !Number.isFinite(rate)) throw new Error('Unexpected series row');
    return { month: `${date[2]}-${date[1]}`, rate };
  });
  if (series.length === 0) throw new Error('Empty series');
  return series;
}

function accumulate(rates: MonthlyRate[]): number {
  return rates.reduce((factor, { rate }) => factor * (1 + rate / 100), 1);
}

/** Corrige `amount` do mês inicial até o último índice divulgado, contando a
 * variação dos dois meses das pontas (mesma regra da Calculadora do Cidadão,
 * do Banco Central). `null` se o mês inicial ainda não tem índice. */
export function correctAmount(amount: number, startMonth: string, series: MonthlyRate[]): InflationResult | null {
  const start = series.findIndex(({ month }) => month === startMonth);
  if (start === -1) return null;
  const factor = accumulate(series.slice(start));
  return {
    corrected: amount * factor,
    accumulated: (factor - 1) * 100,
    lastMonth: series[series.length - 1].month,
    last12Months: (accumulate(series.slice(-12)) - 1) * 100,
  };
}
