import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getStateCities, getStateFigures } from '../../services/publicData';
import { filterCities, type City, type StateFigures } from '../../utils/stateData';
import { BrazilMap } from './BrazilMap';
import { BRAZIL_STATES } from './brazilStates';
import { REGION_NAMES } from './regions';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Mapa do Brasil',
    choose: 'Toque em um estado no mapa ou escolha aqui',
    placeholder: 'Escolha um estado',
    capital: 'Capital',
    region: 'Região',
    population: 'População',
    area: 'Área',
    density: 'Densidade',
    densityUnit: 'hab./km²',
    gdp: 'PIB',
    noData: 'sem dado',
    loading: 'Consultando o IBGE…',
    unavailable: 'Não foi possível consultar o IBGE agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    cities: (count: number) => (count === 1 ? '1 cidade' : `${count} cidades`),
    search: 'Buscar cidade',
    city: 'Cidade',
    noCity: 'Nenhuma cidade com esse nome neste estado.',
    showAll: 'Mostrar todas',
    hint: 'Fonte: IBGE (população estimada, área e PIB). Os dados vêm direto do IBGE para o seu navegador.',
  },
  en: {
    locale: 'en-US',
    heading: 'Map of Brazil',
    choose: 'Tap a state on the map or choose it here',
    placeholder: 'Choose a state',
    capital: 'Capital',
    region: 'Region',
    population: 'Population',
    area: 'Area',
    density: 'Density',
    densityUnit: 'people/km²',
    gdp: 'GDP',
    noData: 'no data',
    loading: 'Looking up IBGE…',
    unavailable: 'Could not reach IBGE right now. Check your connection.',
    retry: 'Try again',
    cities: (count: number) => (count === 1 ? '1 city' : `${count.toLocaleString('en-US')} cities`),
    search: 'Search city',
    city: 'City',
    noCity: 'No city with that name in this state.',
    showAll: 'Show all',
    hint: 'Source: IBGE, the Brazilian statistics agency (estimated population, area and GDP). The data comes straight from IBGE to your browser.',
  },
};

const FIRST_CITIES = 10;

type Details = { phase: 'loading' } | { phase: 'error' } | { phase: 'result'; figures: StateFigures | undefined; cities: City[] };

export function BrazilMapForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [uf, setUf] = useState<string | null>(null);
  const [details, setDetails] = useState<Details>({ phase: 'loading' });
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  // Descarta a resposta de um estado que já não é o escolhido.
  const requestId = useRef(0);
  // Só guarda o que deu certo, para "Tentar de novo" consultar de verdade.
  const figuresCache = useRef<Map<number, StateFigures> | null>(null);
  const citiesCache = useRef(new Map<number, City[]>());

  useEffect(
    () => () => {
      requestId.current += 1;
    },
    [],
  );

  const state = BRAZIL_STATES.find((item) => item.uf === uf);

  async function select(nextUf: string) {
    const next = BRAZIL_STATES.find((item) => item.uf === nextUf);
    if (!next) return;
    const id = ++requestId.current;
    setUf(nextUf);
    setQuery('');
    setShowAll(false);
    setDetails({ phase: 'loading' });
    try {
      const [figures, cities] = await Promise.all([
        figuresCache.current ?? getStateFigures(),
        citiesCache.current.get(next.id) ?? getStateCities(next.id),
      ]);
      figuresCache.current = figures;
      citiesCache.current.set(next.id, cities);
      if (id === requestId.current) setDetails({ phase: 'result', figures: figures.get(next.id), cities });
    } catch {
      if (id === requestId.current) setDetails({ phase: 'error' });
    }
  }

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const orNoData = (value: number | null | undefined, format: (value: number) => string) =>
    value == null ? t.noData : format(value);

  const figures = details.phase === 'result' ? details.figures : undefined;
  const cities = details.phase === 'result' ? filterCities(details.cities, query) : [];
  const visible = showAll || query.trim() ? cities : cities.slice(0, FIRST_CITIES);

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="brazil-map-state">{t.choose}</label>
      <select id="brazil-map-state" value={uf ?? ''} onChange={(event) => void select(event.target.value)}>
        <option value="" disabled>
          {t.placeholder}
        </option>
        {BRAZIL_STATES.map((item) => (
          <option key={item.uf} value={item.uf}>
            {item.name}
          </option>
        ))}
      </select>

      <BrazilMap selected={uf} onSelect={(next) => void select(next)} />

      {state && (
        <div className="result">
          <h4>
            {state.name} ({state.uf})
          </h4>
          <dl className="geography-facts">
            <div>
              <dt>{t.capital}</dt>
              <dd>{state.capital}</dd>
            </div>
            <div>
              <dt>{t.region}</dt>
              <dd>{REGION_NAMES[language][state.region]}</dd>
            </div>
            {details.phase === 'result' && (
              <>
                <div>
                  <dt>
                    {t.population} {figures && `(${figures.populationYear})`}
                  </dt>
                  <dd>{orNoData(figures?.population, (value) => number(value))}</dd>
                </div>
                <div>
                  <dt>{t.area}</dt>
                  <dd>{orNoData(figures?.area, (value) => `${number(value)} km²`)}</dd>
                </div>
                <div>
                  <dt>{t.density}</dt>
                  <dd>
                    {figures?.population && figures.area
                      ? `${number(figures.population / figures.area, 1)} ${t.densityUnit}`
                      : t.noData}
                  </dd>
                </div>
                <div>
                  <dt>
                    {t.gdp} {figures?.gdpYear && `(${figures.gdpYear})`}
                  </dt>
                  <dd>
                    {orNoData(figures?.gdp, (value) =>
                      value.toLocaleString(t.locale, {
                        style: 'currency',
                        currency: 'BRL',
                        notation: 'compact',
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 1,
                      }),
                    )}
                  </dd>
                </div>
              </>
            )}
          </dl>

          {details.phase === 'loading' && <p role="status">{t.loading}</p>}

          {details.phase === 'error' && (
            <>
              <p className="error" role="alert">
                {t.unavailable}
              </p>
              <button type="button" onClick={() => void select(state.uf)}>
                {t.retry}
              </button>
            </>
          )}

          {details.phase === 'result' && (
            <>
              <h4>{t.cities(details.cities.length)}</h4>
              {details.cities.length > FIRST_CITIES && (
                <>
                  <label htmlFor="brazil-map-city">{t.search}</label>
                  <input
                    id="brazil-map-city"
                    type="search"
                    autoComplete="off"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </>
              )}
              {visible.length === 0 ? (
                <p>{t.noCity}</p>
              ) : (
                <div className="geography-cities" tabIndex={0} role="group" aria-label={t.cities(details.cities.length)}>
                  <table>
                    <thead>
                      <tr>
                        <th>{t.city}</th>
                        <th>{t.population}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((city) => (
                        <tr key={city.id}>
                          <td>{city.name}</td>
                          <td>{orNoData(city.population, (value) => number(value))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {visible.length < cities.length && (
                <button type="button" onClick={() => setShowAll(true)}>
                  {t.showAll}
                </button>
              )}
            </>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
