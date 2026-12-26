/** Séries do Banco Central (SGS). */
export const RATE_SERIES = {
  /** % ao ano */
  selic: 432,
  /** % ao ano */
  cdi: 4389,
  /** % ao mês */
  savings: 195,
  /** % em 12 meses */
  inflation: 13522,
  /** PTAX de venda, em R$ */
  dollar: 1,
} as const;

export type RateId = keyof typeof RATE_SERIES;

export interface Rate {
  /** `AAAA-MM-DD` */
  date: string;
  value: number;
}

export type Rates = Partial<Record<RateId, Rate | null>>;

const brazilianDate = (date: Date) =>
  [date.getDate(), date.getMonth() + 1, date.getFullYear()].map((part) => String(part).padStart(2, '0')).join('/');

export function seriesUrl(id: RateId, today: Date): string {
  const base = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${RATE_SERIES[id]}/dados`;
  if (id !== 'selic') return `${base}/ultimos/1?formato=json`;
  // A meta da Selic já vem com datas futuras, até a próxima reunião do Copom.
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10);
  return `${base}?formato=json&dataInicial=${brazilianDate(start)}&dataFinal=${brazilianDate(today)}`;
}

export function parseLatest(raw: unknown): Rate {
  const row = Array.isArray(raw) ? (raw.at(-1) as { data?: unknown; valor?: unknown } | undefined) : undefined;
  const date = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(row?.data));
  const value = Number.parseFloat(String(row?.valor));
  if (!date || !Number.isFinite(value)) throw new Error('Unexpected series format');
  return { date: `${date[3]}-${date[2]}-${date[1]}`, value };
}

export interface FocusForecast {
  indicator: 'Selic' | 'IPCA';
  year: number;
  /** % (Selic no fim do ano; IPCA no ano). */
  value: number;
  /** Data da pesquisa, `AAAA-MM-DD`. */
  date: string;
}

export function focusUrl(): string {
  const filter = "(Indicador eq 'IPCA' or Indicador eq 'Selic') and baseCalculo eq 0";
  // Cada pesquisa tem até 10 linhas (5 anos de cada); 20 garantem a última inteira.
  return `https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais?$top=20&$format=json&$orderby=${encodeURIComponent('Data desc')}&$filter=${encodeURIComponent(filter)}`;
}

export function parseFocus(raw: unknown, currentYear: number): FocusForecast[] {
  const rows = (raw as { value?: { Indicador: string; Data: string; DataReferencia: string; Mediana: number }[] } | null)?.value;
  if (!Array.isArray(rows)) throw new Error('Unexpected Focus format');
  return (['Selic', 'IPCA'] as const).flatMap((indicator) => {
    const own = rows.filter((row) => row.Indicador === indicator);
    const date = own.map((row) => row.Data).sort().at(-1);
    return own
      .filter((row) => row.Data === date && [currentYear, currentYear + 1].includes(Number(row.DataReferencia)))
      .filter((row) => Number.isFinite(row.Mediana))
      .map((row) => ({ indicator, year: Number(row.DataReferencia), value: row.Mediana, date: row.Data }))
      .sort((a, b) => a.year - b.year);
  });
}
