// Leitura das respostas da API de agregados do IBGE (ADR-102).

export interface StateFigures {
  population: number | null;
  populationYear: string;
  /** km² */
  area: number | null;
  /** Em reais. */
  gdp: number | null;
  gdpYear: string;
}

export interface City {
  id: string;
  name: string;
  population: number | null;
}

interface AggregateSeries {
  localidade: { id: string; nome: string };
  serie: Record<string, string>;
}

export type AggregateResponse = { resultados: { series: AggregateSeries[] }[] }[];

function readSeries(raw: AggregateResponse): { id: string; name: string; year: string; value: number | null }[] {
  const series = raw?.[0]?.resultados?.[0]?.series;
  if (!Array.isArray(series) || series.length === 0) throw new Error('Unexpected IBGE format');
  return series.map(({ localidade, serie }) => {
    const [year, text] = Object.entries(serie)[0] ?? ['', ''];
    // O IBGE usa "-", ".." e "..." para dado zerado, não aplicável ou ausente.
    const value = text.trim() === '' ? NaN : Number(text);
    return { id: localidade.id, name: localidade.nome, year, value: Number.isFinite(value) ? value : null };
  });
}

export function parseStateFigures(
  population: AggregateResponse,
  area: AggregateResponse,
  gdp: AggregateResponse,
): Map<number, StateFigures> {
  const areas = new Map(readSeries(area).map(({ id, value }) => [id, value]));
  const gdps = new Map(readSeries(gdp).map((row) => [row.id, row]));
  return new Map(
    readSeries(population).map(({ id, year, value }) => {
      const stateGdp = gdps.get(id);
      return [
        Number(id),
        {
          population: value,
          populationYear: year,
          area: areas.get(id) ?? null,
          // A série vem em milhares de reais.
          gdp: stateGdp?.value == null ? null : stateGdp.value * 1000,
          gdpYear: stateGdp?.year ?? '',
        },
      ];
    }),
  );
}

/** Cidades da mais populosa para a menos. */
export function parseCities(raw: AggregateResponse): City[] {
  return readSeries(raw)
    .map(({ id, name, value }) => ({ id, name: name.replace(/ (- [A-Z]{2}|\([A-Z]{2}\))$/, ''), population: value }))
    .sort((a, b) => (b.population ?? -1) - (a.population ?? -1) || a.name.localeCompare(b.name, 'pt-BR'));
}

function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

export function filterCities(cities: City[], query: string): City[] {
  const wanted = normalize(query);
  return wanted ? cities.filter(({ name }) => normalize(name).includes(wanted)) : cities;
}
