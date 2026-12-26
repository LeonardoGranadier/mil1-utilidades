import type { CountryFigures, Figure } from './countryFigures';
import type { StateFigures } from './stateData';

export const METRICS = [
  'population',
  'area',
  'density',
  'gdp',
  'gdpPerCapita',
  'lifeExpectancy',
  'urban',
  'internet',
] as const;
export type Metric = (typeof METRICS)[number];

/** `year` vazio quando a fonte não tem ano a mostrar (área, densidade). */
export type PlaceFigures = Partial<Record<Metric, Figure>>;

// Em percentuais e em anos de vida, "2 vezes maior" confunde mais que ajuda.
const WITH_RATIO: ReadonlySet<Metric> = new Set(['population', 'area', 'density', 'gdp', 'gdpPerCapita']);

function withDensity(figures: PlaceFigures): PlaceFigures {
  const { population, area } = figures;
  return population && area ? { ...figures, density: { value: population.value / area.value, year: '' } } : figures;
}

export function fromCountry(figures: CountryFigures, area: number): PlaceFigures {
  return withDensity({ ...figures, area: { value: area, year: '' } });
}

export function fromBrazil({ population, populationYear, area, gdp, gdpYear }: StateFigures): PlaceFigures {
  return withDensity({
    ...(population !== null && { population: { value: population, year: populationYear } }),
    ...(area !== null && { area: { value: area, year: '' } }),
    ...(gdp !== null && { gdp: { value: gdp, year: gdpYear } }),
  });
}

export interface ComparisonRow {
  metric: Metric;
  values: [Figure | undefined, Figure | undefined];
  /** Lado com o maior valor; `null` em empate ou sem os dois dados. */
  larger: 0 | 1 | null;
  /** Quantas vezes o maior é o menor; `null` quando não faz sentido. */
  ratio: number | null;
}

/** Uma linha por dado que pelo menos um dos lados tenha. */
export function compare(a: PlaceFigures, b: PlaceFigures): ComparisonRow[] {
  return METRICS.filter((metric) => a[metric] || b[metric]).map((metric) => {
    const values: ComparisonRow['values'] = [a[metric], b[metric]];
    const [first, second] = values;
    if (!first || !second || first.value === second.value) return { metric, values, larger: null, ratio: null };
    const small = Math.min(first.value, second.value);
    const ratio = Math.max(first.value, second.value) / small;
    return {
      metric,
      values,
      larger: first.value > second.value ? 0 : 1,
      // Abaixo de 1,05 apareceria como "1 vez".
      ratio: WITH_RATIO.has(metric) && small > 0 && ratio >= 1.05 ? ratio : null,
    };
  });
}
