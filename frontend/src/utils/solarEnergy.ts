/** Potência de uma placa comum hoje, em kW, e o espaço que ela ocupa. */
export const PANEL_KW = 0.55;
export const PANEL_AREA = 2.6;
/** Parte da energia que sobra depois de calor, sujeira, fios e inversor. */
export const EFFICIENCY = 0.75;

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Média diária de sol de cada mês, em kWh por m². */
export function parseSunlight(raw: unknown): number[] {
  const values = (raw as { properties?: { parameter?: { ALLSKY_SFC_SW_DWN?: Record<string, unknown> } } } | null)?.properties?.parameter
    ?.ALLSKY_SFC_SW_DWN;
  return MONTHS.map((month) => {
    const value = values?.[month];
    // A NASA usa -999 para "sem dado".
    if (typeof value !== 'number' || !(value > 0)) throw new Error('Unexpected sunlight format');
    return value;
  });
}

export interface SolarEstimate {
  panels: number;
  power: number;
  area: number;
  /** kWh de cada mês. */
  monthly: number[];
  /** kWh por mês, na média do ano. */
  average: number;
}

/** Quantas placas geram, na média do ano, o consumo mensal informado (kWh). */
export function estimateSolar(sunlight: number[], consumption: number): SolarEstimate {
  const perPanel = sunlight.map((sun, month) => sun * DAYS[month] * PANEL_KW * EFFICIENCY);
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const panels = Math.ceil((consumption * 12) / sum(perPanel));
  const monthly = perPanel.map((value) => value * panels);
  return { panels, power: panels * PANEL_KW, area: panels * PANEL_AREA, monthly, average: sum(monthly) / 12 };
}
