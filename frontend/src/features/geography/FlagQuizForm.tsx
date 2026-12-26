import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { createQuiz } from '../../utils/quiz';
import { CONTINENT_NAMES, flagUrl } from './continents';
import { COUNTRIES, type Continent } from './countries';
import { QuizGame } from './QuizGame';
import './geography.css';

const TEXT = {
  pt: {
    heading: 'Quiz de bandeiras',
    continent: 'Continente',
    world: 'Mundo todo',
    flag: 'Bandeira de um país',
    answer: (name: string, capital: string, continent: string) => `É ${name}. Capital: ${capital}. Continente: ${continent}.`,
    hint: 'São 10 bandeiras sorteadas a cada partida, entre os 193 países da ONU. Trocar o continente começa uma partida nova.',
  },
  en: {
    heading: 'Flag quiz',
    continent: 'Continent',
    world: 'Whole world',
    flag: 'Flag of a country',
    answer: (name: string, capital: string, continent: string) => `It is ${name}. Capital: ${capital}. Continent: ${continent}.`,
    hint: 'Each game draws 10 flags among the 193 UN member states. Changing the continent starts a new game.',
  },
};

// Quase idênticas: Chade e Romênia, Indonésia e Mônaco.
const LOOKALIKES = [
  ['TD', 'RO'],
  ['ID', 'MC'],
] as const;

const findCountry = (code: string) => COUNTRIES.find((country) => country.code === code)!;

export function FlagQuizForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [continent, setContinent] = useState<Continent | 'world'>('world');

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="flag-quiz-continent">{t.continent}</label>
      <select
        id="flag-quiz-continent"
        value={continent}
        onChange={(event) => setContinent(event.target.value as Continent | 'world')}
      >
        <option value="world">{t.world}</option>
        {Object.entries(CONTINENT_NAMES[language]).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      <QuizGame
        key={continent}
        deal={() =>
          createQuiz(
            COUNTRIES.filter((country) => continent === 'world' || country.continent === continent).map(({ code }) => code),
            LOOKALIKES,
          )
        }
        nameOf={(code) => findCountry(code).name[language]}
        picture={(code) => <img key={code} className="quiz-flag" src={flagUrl(code)} alt={t.flag} />}
        explain={(code) => {
          const country = findCountry(code);
          return t.answer(country.name[language], country.capital[language], CONTINENT_NAMES[language][country.continent]);
        }}
      />

      <p className="hint">{t.hint}</p>
    </section>
  );
}
