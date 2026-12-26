// Leitura da resposta do Banco Mundial (ADR-103).

export const COUNTRY_INDICATORS = {
  population: 'SP.POP.TOTL',
  gdp: 'NY.GDP.MKTP.CD',
  gdpPerCapita: 'NY.GDP.PCAP.CD',
  lifeExpectancy: 'SP.DYN.LE00.IN',
  urban: 'SP.URB.TOTL.IN.ZS',
  internet: 'IT.NET.USER.ZS',
} as const;

export type IndicatorId = keyof typeof COUNTRY_INDICATORS;

export interface Figure {
  value: number;
  year: string;
}

/** Só entra o que o Banco Mundial tem: país sem dado fica sem a chave. */
export type CountryFigures = Partial<Record<IndicatorId, Figure>>;

interface Row {
  indicator?: { id?: string };
  date?: string;
  value?: number | null;
}

export function parseCountryFigures(raw: unknown): CountryFigures {
  // Vem `[página, linhas]`; em erro, só `[{ message }]`.
  const rows = Array.isArray(raw) ? (raw[1] as Row[] | null | undefined) : undefined;
  if (!Array.isArray(rows)) throw new Error('Unexpected World Bank format');

  const figures: CountryFigures = {};
  for (const id of Object.keys(COUNTRY_INDICATORS) as IndicatorId[]) {
    const row = rows.find((item) => item.indicator?.id === COUNTRY_INDICATORS[id]);
    if (typeof row?.value === 'number' && row.date) figures[id] = { value: row.value, year: row.date };
  }
  return figures;
}
