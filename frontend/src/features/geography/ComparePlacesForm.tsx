import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getCountryFigures, getPlaceFigures, getStateCities } from '../../services/publicData';
import { compare, fromBrazil, fromCountry, type Metric, type PlaceFigures } from '../../utils/placeComparison';
import type { City } from '../../utils/stateData';
import { BRAZIL_STATES } from './brazilStates';
import { flagUrl } from './continents';
import { COUNTRIES } from './countries';
import { useLoad } from './useLoad';
import './geography.css';

type Kind = 'country' | 'state' | 'city';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Comparador de lugares',
    kind: 'Comparar',
    kinds: { country: 'Países', state: 'Estados do Brasil', city: 'Cidades do Brasil' } satisfies Record<Kind, string>,
    side: (kind: Kind, side: number) => `${{ country: 'País', state: 'Estado', city: 'Cidade' }[kind]} ${side}`,
    stateOf: (side: number) => `Estado da cidade ${side}`,
    metrics: {
      population: 'População',
      area: 'Área',
      density: 'Densidade',
      gdp: 'PIB',
      gdpPerCapita: 'PIB por pessoa',
      lifeExpectancy: 'Expectativa de vida',
      urban: 'Vivem em cidades',
      internet: 'Usam a internet',
    } satisfies Record<Metric, string>,
    densityUnit: 'hab./km²',
    years: 'anos',
    times: (ratio: string, many: boolean) => `${ratio} vezes o ${many ? 'menor' : 'outro'}`,
    add: 'Adicionar lugar',
    remove: (place: string) => `Remover ${place}`,
    data: 'Dado',
    noData: 'sem dado',
    loading: 'Consultando os dados…',
    unavailable: 'Não foi possível consultar todos os dados agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    sources: {
      country: 'Fontes: Banco Mundial e IBGE (área). Valores em dólares americanos. O ano de cada número aparece ao lado.',
      brazil: 'Fonte: IBGE. O ano de cada número aparece ao lado.',
    },
  },
  en: {
    locale: 'en-US',
    heading: 'Compare places',
    kind: 'Compare',
    kinds: { country: 'Countries', state: 'Brazilian states', city: 'Brazilian cities' } satisfies Record<Kind, string>,
    side: (kind: Kind, side: number) => `${{ country: 'Country', state: 'State', city: 'City' }[kind]} ${side}`,
    stateOf: (side: number) => `State of city ${side}`,
    metrics: {
      population: 'Population',
      area: 'Area',
      density: 'Density',
      gdp: 'GDP',
      gdpPerCapita: 'GDP per person',
      lifeExpectancy: 'Life expectancy',
      urban: 'Live in cities',
      internet: 'Use the internet',
    } satisfies Record<Metric, string>,
    densityUnit: 'people/km²',
    years: 'years',
    times: (ratio: string, many: boolean) => `${ratio} times the ${many ? 'smallest' : 'other'}`,
    add: 'Add a place',
    remove: (place: string) => `Remove ${place}`,
    data: 'Data',
    noData: 'no data',
    loading: 'Looking up the data…',
    unavailable: 'Could not get all the data right now. Check your connection.',
    retry: 'Try again',
    sources: {
      country: 'Sources: World Bank and IBGE (area). Values in US dollars. The year of each number is shown alongside.',
      brazil: 'Source: IBGE, the Brazilian statistics agency. The year of each number is shown alongside.',
    },
  },
};

/** `key` é "country:BR", "state:35" ou "city:3550308". */
async function loadFigures(key: string): Promise<PlaceFigures> {
  const [kind, id] = key.split(':');
  if (kind === 'country') {
    return fromCountry(await getCountryFigures(id), COUNTRIES.find(({ code }) => code === id)!.area);
  }
  const figures = (await getPlaceFigures(`${kind === 'state' ? 'N3' : 'N6'}[${id}]`)).get(Number(id));
  if (!figures) throw new Error('Place missing from the IBGE answer');
  return fromBrazil(figures);
}

const loadCities = (stateId: string) => getStateCities(Number(stateId));

interface Choice {
  country: string;
  state: string;
  /** Estado da cidade. */
  cityState: string;
  /** Vazio: a mais populosa do estado. */
  city: string;
}

/** Sem `choice`, a vaga está livre e nada é consultado. */
function usePlace(kind: Kind, choice: Choice | undefined) {
  const cities = useLoad<City[]>(kind === 'city' && choice ? choice.cityState : null, loadCities);
  const city = cities.data?.find(({ id }) => id === choice?.city) ?? cities.data?.[0];
  const id = kind === 'country' ? choice?.country : kind === 'state' ? choice?.state : choice && city?.id;
  const figures = useLoad<PlaceFigures>(id ? `${kind}:${id}` : null, loadFigures);
  return { cities, city, figures };
}

const stateId = (uf: string) => String(BRAZIL_STATES.find((state) => state.uf === uf)!.id);

const MAX_PLACES = 4;
/** Lugares de partida, um por vaga. */
const STARTERS: Choice[] = [
  ['BR', 'SP'],
  ['AR', 'RJ'],
  ['PT', 'MG'],
  ['US', 'BA'],
].map(([country, uf]) => ({ country, state: stateId(uf), cityState: stateId(uf), city: '' }));

export function ComparePlacesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [kind, setKind] = useState<Kind>('country');
  const [choices, setChoices] = useState<Choice[]>(STARTERS.slice(0, 2));
  // Hooks não podem variar de quantidade: são sempre quatro vagas.
  const slots = [
    usePlace(kind, choices[0]),
    usePlace(kind, choices[1]),
    usePlace(kind, choices[2]),
    usePlace(kind, choices[3]),
  ];
  const places = slots.slice(0, choices.length);

  function change(side: number, next: Partial<Choice>) {
    setChoices((all) => all.map((choice, i) => (i === side ? { ...choice, ...next } : choice)));
  }

  function add() {
    const free = <K extends keyof Choice>(key: K) =>
      STARTERS.find((starter) => !choices.some((choice) => choice[key] === starter[key]))![key];
    setChoices([...choices, { country: free('country'), state: free('state'), cityState: free('cityState'), city: '' }]);
  }

  const countries = [...COUNTRIES].sort((a, b) => a.name[language].localeCompare(b.name[language], t.locale));
  const states = [...BRAZIL_STATES].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  const name = (side: number) => {
    const { country, state } = choices[side];
    if (kind === 'country') return COUNTRIES.find(({ code }) => code === country)!.name[language];
    if (kind === 'state') return BRAZIL_STATES.find(({ id }) => String(id) === state)!.name;
    return places[side].city?.name ?? '…';
  };

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const money = (value: number, options: Intl.NumberFormatOptions) =>
    value.toLocaleString(t.locale, {
      style: 'currency',
      currency: kind === 'country' ? 'USD' : 'BRL',
      minimumFractionDigits: 0,
      ...options,
    });
  const format: Record<Metric, (value: number) => string> = {
    population: (value) => number(value),
    area: (value) => `${number(value, value < 100 ? 1 : 0)} km²`,
    density: (value) => `${number(value, 1)} ${t.densityUnit}`,
    gdp: (value) => money(value, { notation: 'compact', maximumFractionDigits: 1 }),
    gdpPerCapita: (value) => money(value, { maximumFractionDigits: 0 }),
    lifeExpectancy: (value) => `${number(value, 1)} ${t.years}`,
    urban: (value) => `${number(value, 1)}%`,
    internet: (value) => `${number(value, 1)}%`,
  };

  const failed = places.some(({ cities, figures }) => cities.failed || figures.failed);
  const loading = places.some(({ cities, figures }) => !cities.failed && !figures.failed && !figures.data);
  const rows = compare(places.map(({ figures }) => figures.data ?? {}));
  const many = places.length > 2;

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="compare-kind">{t.kind}</label>
      <select id="compare-kind" value={kind} onChange={(event) => setKind(event.target.value as Kind)}>
        {(Object.keys(t.kinds) as Kind[]).map((id) => (
          <option key={id} value={id}>
            {t.kinds[id]}
          </option>
        ))}
      </select>

      <div className="compare-sides">
        {places.map(({ cities, city }, side) => (
          <div key={side}>
            {kind === 'country' && (
              <>
                <label htmlFor={`compare-country-${side}`}>{t.side(kind, side + 1)}</label>
                <select
                  id={`compare-country-${side}`}
                  value={choices[side].country}
                  onChange={(event) => change(side, { country: event.target.value })}
                >
                  {countries.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.name[language]}
                    </option>
                  ))}
                </select>
              </>
            )}
            {kind !== 'country' && (
              <>
                <label htmlFor={`compare-state-${side}`}>
                  {kind === 'state' ? t.side(kind, side + 1) : t.stateOf(side + 1)}
                </label>
                <select
                  id={`compare-state-${side}`}
                  value={kind === 'state' ? choices[side].state : choices[side].cityState}
                  onChange={(event) =>
                    change(side, kind === 'state' ? { state: event.target.value } : { cityState: event.target.value, city: '' })
                  }
                >
                  {states.map((item) => (
                    <option key={item.id} value={String(item.id)}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </>
            )}
            {kind === 'city' && (
              <>
                <label htmlFor={`compare-city-${side}`}>{t.side(kind, side + 1)}</label>
                <select
                  id={`compare-city-${side}`}
                  value={city?.id ?? ''}
                  disabled={!cities.data}
                  onChange={(event) => change(side, { city: event.target.value })}
                >
                  {!cities.data && <option value="">…</option>}
                  {[...(cities.data ?? [])]
                    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                </select>
              </>
            )}
            {many && (
              <button
                type="button"
                className="compare-remove"
                onClick={() => setChoices(choices.filter((_, i) => i !== side))}
              >
                {t.remove(t.side(kind, side + 1))}
              </button>
            )}
          </div>
        ))}
      </div>
      {places.length < MAX_PLACES && (
        <button type="button" className="quiz-next" onClick={add}>
          + {t.add}
        </button>
      )}

      {loading && <p role="status">{t.loading}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <button
            type="button"
            onClick={() =>
              places.forEach(({ cities, figures }) => {
                if (cities.failed) cities.retry();
                if (figures.failed) figures.retry();
              })
            }
          >
            {t.retry}
          </button>
        </>
      )}

      {rows.length > 0 && (
        <div className="result">
          <table className={many ? 'compare-table many' : 'compare-table'}>
            <thead>
              <tr>
                <th scope="col">{t.data}</th>
                {places.map((_, side) => (
                  <th key={side} scope="col">
                    {kind === 'country' && <img src={flagUrl(choices[side].country)} alt="" />}
                    {name(side)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ metric, values, larger, ratio }) => (
                <tr key={metric}>
                  <th scope="row">{t.metrics[metric]}</th>
                  {values.map((figure, side) => (
                    <td key={side} data-place={name(side)} className={larger === side ? 'larger' : undefined}>
                      {figure ? format[metric](figure.value) : places[side].figures.data ? t.noData : '…'}
                      {figure?.year && <small>{figure.year}</small>}
                      {larger === side && ratio !== null && <small>{t.times(number(ratio, ratio < 10 ? 1 : 0), many)}</small>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="hint">{kind === 'country' ? t.sources.country : t.sources.brazil}</p>
    </section>
  );
}
