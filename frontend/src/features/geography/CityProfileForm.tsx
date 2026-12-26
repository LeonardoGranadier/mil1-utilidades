import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getCityIndicators, getCityOutline, getPlaceFigures } from '../../services/publicData';
import type { Figure } from '../../utils/countryFigures';
import type { StateFigures } from '../../utils/stateData';
import { BRAZIL_STATES } from './brazilStates';
import { CitySearch } from './CitySearch';
import type { FoundCity } from './cityLookup';
import { REGION_NAMES } from './regions';
import { useLoad } from './useLoad';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Raio-x do município',
    search: 'Cidade ou código do IBGE',
    outline: (name: string) => `Contorno de ${name}`,
    state: 'Estado',
    region: 'Região',
    code: 'Código do IBGE',
    demonym: 'Quem nasce lá é',
    coordinates: 'Coordenadas da sede',
    people: 'População e território',
    population: 'População',
    area: 'Área',
    density: 'Densidade',
    densityUnit: 'hab./km²',
    economy: 'Economia',
    gdp: 'PIB',
    gdpPerCapita: 'PIB por pessoa',
    wage: 'Salário médio formal',
    wageUnit: 'salários mínimos',
    education: 'Educação',
    schooling: 'Crianças de 6 a 14 anos na escola',
    idebEarly: 'Ideb, 1º ao 5º ano',
    idebLate: 'Ideb, 6º ao 9º ano',
    life: 'Saúde e saneamento',
    sewage: 'Domicílios com esgoto adequado',
    trees: 'Domicílios em ruas com árvores',
    infantMortality: 'Mortalidade infantil',
    mortalityUnit: 'por mil nascidos',
    noData: 'sem dado',
    loading: 'Consultando o IBGE…',
    unavailable: 'Não foi possível consultar todos os dados do IBGE agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    hint: 'Fonte: IBGE. O ano de cada número aparece entre parênteses. Ideb da rede pública, de 0 a 10.',
  },
  en: {
    locale: 'en-US',
    heading: 'Brazilian city profile',
    search: 'City or IBGE code',
    outline: (name: string) => `Outline of ${name}`,
    state: 'State',
    region: 'Region',
    code: 'IBGE code',
    demonym: 'Demonym (in Portuguese)',
    coordinates: 'City center coordinates',
    people: 'Population and territory',
    population: 'Population',
    area: 'Area',
    density: 'Density',
    densityUnit: 'people/km²',
    economy: 'Economy',
    gdp: 'GDP',
    gdpPerCapita: 'GDP per person',
    wage: 'Average formal wage',
    wageUnit: 'minimum wages',
    education: 'Education',
    schooling: 'Children aged 6 to 14 in school',
    idebEarly: 'Ideb score, grades 1 to 5',
    idebLate: 'Ideb score, grades 6 to 9',
    life: 'Health and sanitation',
    sewage: 'Homes with adequate sewage',
    trees: 'Homes on streets with trees',
    infantMortality: 'Infant mortality',
    mortalityUnit: 'per thousand births',
    noData: 'no data',
    loading: 'Looking up IBGE…',
    unavailable: 'Could not get all the IBGE data right now. Check your connection.',
    retry: 'Try again',
    hint: 'Source: IBGE, the Brazilian statistics agency. The year of each number is in parentheses. Ideb is the public school quality score, from 0 to 10.',
  },
};

const loadFigures = async (id: string): Promise<StateFigures> => {
  const figures = (await getPlaceFigures(`N6[${id}]`)).get(Number(id));
  if (!figures) throw new Error('City missing from the IBGE answer');
  return figures;
};
const loadIndicators = (id: string) => getCityIndicators(Number(id));
const loadOutline = (id: string) => getCityOutline(Number(id));

export function CityProfileForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [city, setCity] = useState<FoundCity | null>(null);
  const key = city && String(city.id);
  const figures = useLoad(key, loadFigures);
  const indicators = useLoad(key, loadIndicators);
  // Só enfeita: se falhar, a tela segue sem o mapa.
  const outline = useLoad(key, loadOutline);

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const reais = (value: number, options: Intl.NumberFormatOptions) =>
    value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, ...options });

  const fact = (label: string, value: string) => (
    <div key={label}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
  const figure = (label: string, data: Figure | null | undefined, format: (value: number) => string) =>
    fact(data?.year ? `${label} (${data.year})` : label, data ? format(data.value) : t.noData);
  const known = (value: number | null, year = ''): Figure | null => (value === null ? null : { value, year });

  const base = figures.data;
  const social = indicators.data?.figures;
  const state = city && BRAZIL_STATES.find(({ uf }) => uf === city.uf);
  const failed = figures.failed || indicators.failed;
  const loading = city && ((!base && !figures.failed) || (!social && !indicators.failed));

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>
      <CitySearch id="city-profile-search" label={t.search} onSelect={setCity} />

      {city && state && (
        <div className="result">
          <h4>
            {city.name} ({city.uf})
          </h4>
          {outline.data && (
            <svg className="city-outline" viewBox={outline.data.viewBox} role="img" aria-label={t.outline(city.name)}>
              <path d={outline.data.path} fillRule="evenodd" />
            </svg>
          )}
          <dl className="geography-facts">
            {fact(t.state, state.name)}
            {fact(t.region, REGION_NAMES[language][state.region])}
            {fact(t.code, String(city.id))}
            {fact(t.coordinates, `${number(city.latitude, 2)}°, ${number(city.longitude, 2)}°`)}
            {indicators.data?.demonym && fact(t.demonym, indicators.data.demonym)}
          </dl>

          {base && (
            <>
              <h5>{t.people}</h5>
              <dl className="geography-facts">
                {figure(t.population, known(base.population, base.populationYear), (value) => number(value))}
                {figure(t.area, known(base.area), (value) => `${number(value, value < 100 ? 1 : 0)} km²`)}
                {figure(
                  t.density,
                  known(base.population !== null && base.area ? base.population / base.area : null),
                  (value) => `${number(value, 1)} ${t.densityUnit}`,
                )}
              </dl>
            </>
          )}

          {(base || social) && (
            <>
              <h5>{t.economy}</h5>
              <dl className="geography-facts">
                {base &&
                  figure(t.gdp, known(base.gdp, base.gdpYear), (value) =>
                    reais(value, { notation: 'compact', maximumFractionDigits: 1 }),
                  )}
                {social && figure(t.gdpPerCapita, social.gdpPerCapita, (value) => reais(value, { maximumFractionDigits: 0 }))}
                {social && figure(t.wage, social.wage, (value) => `${number(value, 1)} ${t.wageUnit}`)}
              </dl>
            </>
          )}

          {social && (
            <>
              <h5>{t.education}</h5>
              <dl className="geography-facts">
                {figure(t.schooling, social.schooling, (value) => `${number(value, 1)}%`)}
                {figure(t.idebEarly, social.idebEarly, (value) => number(value, 1))}
                {figure(t.idebLate, social.idebLate, (value) => number(value, 1))}
              </dl>
              <h5>{t.life}</h5>
              <dl className="geography-facts">
                {figure(t.sewage, social.sewage, (value) => `${number(value, 1)}%`)}
                {figure(t.trees, social.trees, (value) => `${number(value, 1)}%`)}
                {figure(t.infantMortality, social.infantMortality, (value) => `${number(value, 1)} ${t.mortalityUnit}`)}
              </dl>
            </>
          )}

          {loading && <p role="status">{t.loading}</p>}
          {failed && (
            <>
              <p className="error" role="alert">
                {t.unavailable}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (figures.failed) figures.retry();
                  if (indicators.failed) indicators.retry();
                }}
              >
                {t.retry}
              </button>
            </>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
