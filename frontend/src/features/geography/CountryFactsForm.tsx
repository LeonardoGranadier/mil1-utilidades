import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getCountryFigures } from '../../services/publicData';
import type { CountryFigures, Figure } from '../../utils/countryFigures';
import { CONTINENT_NAMES, flagUrl } from './continents';
import { COUNTRIES } from './countries';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Raio-x dos países',
    choose: 'País',
    placeholder: 'Escolha um país',
    surprise: 'Me surpreenda',
    flagOf: (name: string) => `Bandeira: ${name}`,
    capital: 'Capital',
    continent: 'Continente',
    area: 'Área',
    language: (many: boolean) => (many ? 'Idiomas' : 'Idioma'),
    currency: (many: boolean) => (many ? 'Moedas' : 'Moeda'),
    population: 'População',
    gdp: 'PIB',
    gdpPerCapita: 'PIB por pessoa',
    lifeExpectancy: 'Expectativa de vida',
    years: 'anos',
    urban: 'Vivem em cidades',
    internet: 'Usam a internet',
    noData: 'sem dado',
    loading: 'Consultando o Banco Mundial…',
    unavailable: 'Não foi possível consultar o Banco Mundial agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    hint: 'Fontes: IBGE (capital, área, idioma e moeda) e Banco Mundial (demais dados, com o ano ao lado). Valores em dólares americanos.',
  },
  en: {
    locale: 'en-US',
    heading: 'Country facts',
    choose: 'Country',
    placeholder: 'Choose a country',
    surprise: 'Surprise me',
    flagOf: (name: string) => `Flag: ${name}`,
    capital: 'Capital',
    continent: 'Continent',
    area: 'Area',
    language: (many: boolean) => (many ? 'Languages' : 'Language'),
    currency: (many: boolean) => (many ? 'Currencies' : 'Currency'),
    population: 'Population',
    gdp: 'GDP',
    gdpPerCapita: 'GDP per person',
    lifeExpectancy: 'Life expectancy',
    years: 'years',
    urban: 'Live in cities',
    internet: 'Use the internet',
    noData: 'no data',
    loading: 'Looking up the World Bank…',
    unavailable: 'Could not reach the World Bank right now. Check your connection.',
    retry: 'Try again',
    hint: 'Sources: IBGE (capital, area, language and currency) and World Bank (other data, with the year alongside). Values in US dollars.',
  },
};

type Details = { phase: 'loading' } | { phase: 'error' } | { phase: 'result'; figures: CountryFigures };

export function CountryFactsForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [code, setCode] = useState('');
  const [details, setDetails] = useState<Details>({ phase: 'loading' });
  // Descarta a resposta de um país que já não é o escolhido.
  const requestId = useRef(0);
  const cache = useRef(new Map<string, CountryFigures>());

  useEffect(
    () => () => {
      requestId.current += 1;
    },
    [],
  );

  async function select(next: string) {
    const id = ++requestId.current;
    setCode(next);
    setDetails({ phase: 'loading' });
    try {
      const figures = cache.current.get(next) ?? (await getCountryFigures(next));
      cache.current.set(next, figures);
      if (id === requestId.current) setDetails({ phase: 'result', figures });
    } catch {
      if (id === requestId.current) setDetails({ phase: 'error' });
    }
  }

  function surprise() {
    const others = COUNTRIES.filter((item) => item.code !== code);
    void select(others[Math.floor(Math.random() * others.length)].code);
  }

  const country = COUNTRIES.find((item) => item.code === code);
  const sorted = [...COUNTRIES].sort((a, b) => a.name[language].localeCompare(b.name[language], t.locale));

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const dollars = (value: number, options: Intl.NumberFormatOptions) =>
    value.toLocaleString(t.locale, { style: 'currency', currency: 'USD', minimumFractionDigits: 0, ...options });

  const list = (items: string[]) => new Intl.ListFormat(t.locale).format(items);

  const fact = (label: string, value: string) => (
    <div key={label}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
  const figure = (label: string, data: Figure | undefined, format: (value: number) => string) =>
    fact(data ? `${label} (${data.year})` : label, data ? format(data.value) : t.noData);

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="country-facts-country">{t.choose}</label>
      <select id="country-facts-country" value={code} onChange={(event) => void select(event.target.value)}>
        <option value="" disabled>
          {t.placeholder}
        </option>
        {sorted.map((item) => (
          <option key={item.code} value={item.code}>
            {item.name[language]}
          </option>
        ))}
      </select>
      <button type="button" className="quiz-next" onClick={surprise}>
        🎲 {t.surprise}
      </button>

      {country && (
        <div className="result">
          <div className="country-title">
            <img key={country.code} src={flagUrl(country.code)} alt={t.flagOf(country.name[language])} />
            <h4>{country.name[language]}</h4>
          </div>
          <dl className="geography-facts">
            {fact(t.capital, country.capital[language])}
            {fact(t.continent, CONTINENT_NAMES[language][country.continent])}
            {fact(t.area, `${number(country.area, country.area < 100 ? 1 : 0)} km²`)}
            {fact(t.language(country.languages[language].length > 1), list(country.languages[language]))}
            {fact(t.currency(country.currencies[language].length > 1), list(country.currencies[language]))}
            {details.phase === 'result' && (
              <>
                {figure(t.population, details.figures.population, (value) => number(value))}
                {figure(t.gdp, details.figures.gdp, (value) => dollars(value, { notation: 'compact', maximumFractionDigits: 1 }))}
                {figure(t.gdpPerCapita, details.figures.gdpPerCapita, (value) => dollars(value, { maximumFractionDigits: 0 }))}
                {figure(t.lifeExpectancy, details.figures.lifeExpectancy, (value) => `${number(value, 1)} ${t.years}`)}
                {figure(t.urban, details.figures.urban, (value) => `${number(value, 1)}%`)}
                {figure(t.internet, details.figures.internet, (value) => `${number(value, 1)}%`)}
              </>
            )}
          </dl>

          {details.phase === 'loading' && <p role="status">{t.loading}</p>}
          {details.phase === 'error' && (
            <>
              <p className="error" role="alert">
                {t.unavailable}
              </p>
              <button type="button" onClick={() => void select(country.code)}>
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
