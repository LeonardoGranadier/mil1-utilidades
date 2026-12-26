import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getNameFigures } from '../../services/publicData';
import { normalizeName } from '../../utils/namePopularity';
import { BRAZIL_STATES } from '../geography/brazilStates';
import '../geography/geography.css';
import { useLoad } from '../geography/useLoad';
import './curiosities.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Popularidade de nomes',
    name: 'Primeiro nome',
    place: 'Onde',
    brazil: 'Brasil todo',
    submit: 'Consultar',
    invalid: 'Digite só o primeiro nome, com letras.',
    loading: 'Consultando o IBGE…',
    unknown: (name: string) => `O IBGE não divulga dados de "${name}" aqui. Pode ser um nome raro ou ter outra grafia.`,
    unavailable: 'Não foi possível consultar o IBGE agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    people: (count: string) => `${count} pessoas`,
    rank: 'Posição entre os nomes',
    rankValue: (rank: string) => `${rank}º`,
    share: 'Proporção',
    oneIn: (count: string) => `1 em cada ${count}`,
    women: 'Mulheres',
    men: 'Homens',
    age: 'Metade tem até',
    years: (age: string) => `${age} anos`,
    decades: 'Em que década nasceram',
    until: 'até 1939',
    decade: (decade: number) => `${decade}`,
    hint: 'Fonte: IBGE, Censo 2022. Conta só o primeiro nome de quem estava vivo no Censo; a década de 2020 vai até 2022.',
  },
  en: {
    locale: 'en-US',
    heading: 'Name popularity in Brazil',
    name: 'First name',
    place: 'Where',
    brazil: 'All of Brazil',
    submit: 'Look up',
    invalid: 'Enter only the first name, using letters.',
    loading: 'Looking up IBGE…',
    unknown: (name: string) => `IBGE publishes no data for "${name}" here. It may be rare or have another spelling.`,
    unavailable: 'Could not reach IBGE right now. Check your connection.',
    retry: 'Try again',
    people: (count: string) => `${count} people`,
    rank: 'Rank among names',
    rankValue: (rank: string) => `#${rank}`,
    share: 'Share',
    oneIn: (count: string) => `1 in ${count}`,
    women: 'Women',
    men: 'Men',
    age: 'Half are up to',
    years: (age: string) => `${age} years old`,
    decades: 'Decade of birth',
    until: 'to 1939',
    decade: (decade: number) => `${decade}s`,
    hint: 'Source: IBGE, 2022 Census. Counts only the first name of people alive at the Census; the 2020s go up to 2022.',
  },
};

const load = (key: string) => {
  const [name, locality] = key.split('|');
  return getNameFigures(name, Number(locality));
};

export function NamePopularityForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  const [searched, setSearched] = useState<{ name: string; label: string } | null>(null);
  const [locality, setLocality] = useState(0);
  const [invalid, setInvalid] = useState(false);
  const { data, failed, retry } = useLoad(searched && `${searched.name}|${locality}`, load);

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const fact = (label: string, value: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const name = normalizeName(text);
    setInvalid(name === null);
    setSearched(name === null ? null : { name, label: text.trim() });
  }

  const figures = data === 'unknown' ? null : data;
  const byGender = figures ? figures.women + figures.men : 0;
  const most = figures ? Math.max(...figures.decades.map(({ people }) => people)) : 0;

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <label htmlFor="name-text">{t.name}</label>
        <input id="name-text" type="text" autoComplete="off" maxLength={60} value={text} onChange={(event) => setText(event.target.value)} />
        <label htmlFor="name-place">{t.place}</label>
        <select id="name-place" value={locality} onChange={(event) => setLocality(Number(event.target.value))}>
          <option value={0}>{t.brazil}</option>
          {[...BRAZIL_STATES]
            .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
            .map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
        </select>
        <button type="submit" className="curiosities-action">
          {t.submit}
        </button>
      </form>

      {invalid && (
        <p className="error" role="alert">
          {t.invalid}
        </p>
      )}
      {searched && data === null && !failed && <p role="status">{t.loading}</p>}
      {searched && data === 'unknown' && <p role="status">{t.unknown(searched.label)}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <button type="button" onClick={retry}>
            {t.retry}
          </button>
        </>
      )}

      {searched && figures && (
        <div className="result">
          <h4 role="status">
            {searched.label}: {t.people(number(figures.total))}
          </h4>
          <dl className="geography-facts">
            {fact(t.rank, t.rankValue(number(figures.rank)))}
            {figures.percent > 0 && fact(t.share, t.oneIn(number(Math.round(100 / figures.percent))))}
            {byGender > 0 && fact(t.women, `${number((figures.women / byGender) * 100, 1)}%`)}
            {byGender > 0 && fact(t.men, `${number((figures.men / byGender) * 100, 1)}%`)}
            {figures.medianAge !== null && fact(t.age, t.years(number(figures.medianAge)))}
          </dl>

          {most > 0 && (
            <>
              <h5>{t.decades}</h5>
              <ul className="decade-bars">
                {figures.decades.map(({ decade, people }) => (
                  <li key={decade}>
                    <span>{decade <= 1930 ? t.until : t.decade(decade)}</span>
                    <span className="decade-track" aria-hidden="true">
                      <span style={{ width: `${(people / most) * 100}%` }} />
                    </span>
                    <span>{number(people)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
