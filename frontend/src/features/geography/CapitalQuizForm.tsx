import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { createQuiz } from '../../utils/quiz';
import { CAPITALS, type Capital } from './capitals';
import { CONTINENT_NAMES } from './continents';
import { QuizGame } from './QuizGame';
import './geography.css';

const TEXT = {
  pt: {
    heading: 'Quiz de capitais',
    scope: 'Capitais de',
    world: 'Mundo todo',
    brazil: 'Estados do Brasil',
    question: 'Qual é a capital deste lugar?',
    answer: (place: string, capital: string) => `${place}: a capital é ${capital}.`,
    hint: 'São 10 perguntas sorteadas a cada partida. Ficam de fora os lugares em que o nome entrega a resposta, como México. Trocar a opção começa uma partida nova.',
  },
  en: {
    heading: 'Capitals quiz',
    scope: 'Capitals of',
    world: 'Whole world',
    brazil: 'States of Brazil',
    question: 'What is the capital of this place?',
    answer: (place: string, capital: string) => `${place}: the capital is ${capital}.`,
    hint: 'Each game draws 10 questions. Places whose name gives the answer away, like Mexico, are left out. Changing the option starts a new game.',
  },
};

type Scope = Capital['group'] | 'world';

const find = (id: string) => CAPITALS.find((item) => item.id === id)!;

export function CapitalQuizForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [scope, setScope] = useState<Scope>('world');

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="capital-quiz-scope">{t.scope}</label>
      <select id="capital-quiz-scope" value={scope} onChange={(event) => setScope(event.target.value as Scope)}>
        <option value="world">{t.world}</option>
        <option value="brazil">{t.brazil}</option>
        {Object.entries(CONTINENT_NAMES[language]).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      <QuizGame
        key={scope}
        deal={() =>
          createQuiz(
            CAPITALS.filter(({ group }) => (scope === 'world' ? group !== 'brazil' : group === scope)).map(({ id }) => id),
          )
        }
        nameOf={(id) => find(id).capital[language]}
        picture={(id) => (
          <p className="quiz-question">
            {t.question} <strong>{find(id).place[language]}</strong>
          </p>
        )}
        explain={(id) => t.answer(find(id).place[language], find(id).capital[language])}
      />

      <p className="hint">{t.hint}</p>
    </section>
  );
}
