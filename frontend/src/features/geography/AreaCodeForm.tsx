import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { parseAreaCode } from '../../utils/areaCode';
import { BRAZIL_CITIES } from './brazilCities';
import { BRAZIL_STATES } from './brazilStates';
import { CitySearch } from './CitySearch';
import type { FoundCity } from './cityLookup';
import './geography.css';

const TEXT = {
  pt: {
    heading: 'Consulta de DDD',
    code: 'DDD ou telefone com DDD',
    placeholder: 'Ex.: 19 ou (19) 98765-4321',
    city: 'Ou busque uma cidade',
    result: (ddd: number) => `DDD ${ddd}`,
    ofCity: (city: string, ddd: number) => `O DDD de ${city} é ${ddd}`,
    states: 'Estado',
    count: 'Cidades',
    unknown: (ddd: number) => `O DDD ${ddd} não existe no Brasil.`,
    list: 'Cidades com este DDD',
    hint: 'O DDD mostra onde a linha foi registrada, não onde a pessoa está. O que você digita não sai do seu navegador.',
  },
  en: {
    heading: 'Brazilian area codes',
    code: 'Area code or phone number with it',
    placeholder: 'E.g. 19 or (19) 98765-4321',
    city: 'Or search for a city',
    result: (ddd: number) => `Area code ${ddd}`,
    ofCity: (city: string, ddd: number) => `The area code of ${city} is ${ddd}`,
    states: 'State',
    count: 'Cities',
    unknown: (ddd: number) => `There is no area code ${ddd} in Brazil.`,
    list: 'Cities with this area code',
    hint: 'The area code tells where the line was registered, not where the person is. What you type stays in your browser.',
  },
};

function findCities(ddd: number) {
  return BRAZIL_STATES.flatMap((state) =>
    BRAZIL_CITIES[state.id].filter((city) => city[5] === ddd).map(([name, , , , id]) => ({ id, name, state })),
  ).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

export function AreaCodeForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  const [city, setCity] = useState<FoundCity | null>(null);
  // Trocar a `key` limpa a busca de cidade quando a pessoa digita um DDD.
  const [searchKey, setSearchKey] = useState(0);

  const ddd = city ? city.ddd : parseAreaCode(text);
  const cities = ddd === null ? [] : findCities(ddd);
  const states = [...new Set(cities.map(({ state }) => state))];

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="ddd-code">{t.code}</label>
      <input
        id="ddd-code"
        type="text"
        inputMode="tel"
        autoComplete="off"
        placeholder={t.placeholder}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (city) {
            setCity(null);
            setSearchKey((key) => key + 1);
          }
        }}
      />
      <CitySearch
        key={searchKey}
        id="ddd-city"
        label={t.city}
        onSelect={(found) => {
          setCity(found);
          setText('');
        }}
      />

      {ddd !== null && cities.length === 0 && (
        <p className="error" role="alert">
          {t.unknown(ddd)}
        </p>
      )}
      {ddd !== null && cities.length > 0 && (
        <div className="result">
          <h4 role="status">{city ? t.ofCity(`${city.name} (${city.uf})`, ddd) : t.result(ddd)}</h4>
          <dl className="geography-facts">
            <div>
              <dt>{t.states}</dt>
              <dd>{states.map(({ name }) => name).join(', ')}</dd>
            </div>
            <div>
              <dt>{t.count}</dt>
              <dd>{cities.length}</dd>
            </div>
          </dl>
          <h5>{t.list}</h5>
          <ul className="ddd-cities">
            {cities.map(({ id, name, state }) => (
              <li key={id}>{states.length > 1 ? `${name} (${state.uf})` : name}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
