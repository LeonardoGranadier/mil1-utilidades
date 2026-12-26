import { useLanguage } from '../../context/useLanguage';
import { createQuiz } from '../../utils/quiz';
import { BrazilMap } from './BrazilMap';
import { BRAZIL_STATES } from './brazilStates';
import { QuizGame } from './QuizGame';
import { REGION_NAMES } from './regions';
import './geography.css';

const TEXT = {
  pt: {
    heading: 'Que estado é esse?',
    outline: 'Contorno de um estado do Brasil',
    answer: (name: string, capital: string, region: string) => `É ${name}. Capital: ${capital}. Região: ${region}.`,
    hint: 'São 10 estados sorteados a cada partida. O tamanho não ajuda: todos os contornos aparecem ampliados. Mapa: IBGE.',
  },
  en: {
    heading: 'Which state is this?',
    outline: 'Outline of a Brazilian state',
    answer: (name: string, capital: string, region: string) => `It is ${name}. Capital: ${capital}. Region: ${region}.`,
    hint: 'Each game draws 10 states. Size is no clue: every outline is enlarged. Map: IBGE.',
  },
};

const UFS = BRAZIL_STATES.map(({ uf }) => uf);
const dealStates = () => createQuiz(UFS);
const findState = (uf: string) => BRAZIL_STATES.find((state) => state.uf === uf)!;

function StateOutline({ uf, label }: { uf: string; label: string }) {
  const { box, path } = findState(uf);
  const [x, y, width, height] = box;
  const margin = Math.max(width, height) * 0.04;
  return (
    <svg
      className="quiz-outline"
      viewBox={`${x - margin} ${y - margin} ${width + margin * 2} ${height + margin * 2}`}
      role="img"
      aria-label={label}
    >
      <path d={path} fillRule="evenodd" />
    </svg>
  );
}

export function StateQuizForm() {
  const { language } = useLanguage();
  const t = TEXT[language];

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>
      <QuizGame
        deal={dealStates}
        nameOf={(uf) => findState(uf).name}
        picture={(uf) => <StateOutline uf={uf} label={t.outline} />}
        explain={(uf) => {
          const { name, capital, region } = findState(uf);
          return t.answer(name, capital, REGION_NAMES[language][region]);
        }}
        extra={(uf) => <BrazilMap selected={uf} />}
      />
      <p className="hint">{t.hint}</p>
    </section>
  );
}
