import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { createQuiz } from '../../utils/stateQuiz';
import { BrazilMap } from './BrazilMap';
import { BRAZIL_STATES } from './brazilStates';
import { REGION_NAMES } from './regions';
import './geography.css';

const TEXT = {
  pt: {
    heading: 'Que estado é esse?',
    round: (current: number, total: number) => `Rodada ${current} de ${total}`,
    score: (score: number) => `${score} ${score === 1 ? 'acerto' : 'acertos'}`,
    outline: 'Contorno de um estado do Brasil',
    options: 'Opções',
    right: 'Acertou!',
    wrong: 'Não foi dessa vez.',
    answer: (name: string, capital: string, region: string) => `É ${name}. Capital: ${capital}. Região: ${region}.`,
    next: 'Próxima',
    finish: 'Ver resultado',
    final: (score: number, total: number) => `Você acertou ${score} de ${total}`,
    messages: ['Perfeito! Você conhece o Brasil de ponta a ponta.', 'Muito bom! Faltou pouco.', 'Bom começo. Tente de novo!', 'O mapa do Brasil pode ajudar. Tente de novo!'],
    again: 'Jogar de novo',
    hint: 'São 10 estados sorteados a cada partida. O tamanho não ajuda: todos os contornos aparecem ampliados. Mapa: IBGE.',
  },
  en: {
    heading: 'Which state is this?',
    round: (current: number, total: number) => `Round ${current} of ${total}`,
    score: (score: number) => `${score} correct`,
    outline: 'Outline of a Brazilian state',
    options: 'Options',
    right: 'Correct!',
    wrong: 'Not this time.',
    answer: (name: string, capital: string, region: string) => `It is ${name}. Capital: ${capital}. Region: ${region}.`,
    next: 'Next',
    finish: 'See result',
    final: (score: number, total: number) => `You got ${score} out of ${total}`,
    messages: ['Perfect! You know Brazil from end to end.', 'Very good! Almost there.', 'Good start. Try again!', 'The map of Brazil can help. Try again!'],
    again: 'Play again',
    hint: 'Each game draws 10 states. Size is no clue: every outline is enlarged. Map: IBGE.',
  },
};

const UFS = BRAZIL_STATES.map(({ uf }) => uf);
const findState = (uf: string) => BRAZIL_STATES.find((state) => state.uf === uf)!;

export function StateQuizForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [rounds, setRounds] = useState(() => createQuiz(UFS));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const nextButton = useRef<HTMLButtonElement>(null);

  // Os botões de opção são desativados ao responder; sem isto, quem joga
  // pelo teclado perderia o foco a cada rodada.
  useEffect(() => {
    if (picked) nextButton.current?.focus({ preventScroll: true });
  }, [picked]);

  function answer(uf: string) {
    if (picked) return;
    setPicked(uf);
    if (uf === rounds[index].answer) setScore((value) => value + 1);
  }

  function next() {
    setPicked(null);
    setIndex((value) => value + 1);
  }

  function restart() {
    setRounds(createQuiz(UFS));
    setIndex(0);
    setScore(0);
    setPicked(null);
  }

  if (index >= rounds.length) {
    const ratio = score / rounds.length;
    const message = t.messages[ratio === 1 ? 0 : ratio >= 0.7 ? 1 : ratio >= 0.4 ? 2 : 3];
    return (
      <section className="geography-form">
        <h3>{t.heading}</h3>
        <div className="result" role="status">
          <p className="quiz-final">
            <strong>{t.final(score, rounds.length)}</strong>
          </p>
          <p>{message}</p>
        </div>
        <button type="button" className="quiz-next" onClick={restart}>
          {t.again}
        </button>
      </section>
    );
  }

  const round = rounds[index];
  const state = findState(round.answer);
  const [x, y, width, height] = state.box;
  const margin = Math.max(width, height) * 0.04;

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <p className="quiz-progress">
        <span>{t.round(index + 1, rounds.length)}</span>
        <strong>{t.score(score)}</strong>
      </p>

      <svg
        className="quiz-outline"
        viewBox={`${x - margin} ${y - margin} ${width + margin * 2} ${height + margin * 2}`}
        role="img"
        aria-label={t.outline}
      >
        <path d={state.path} fillRule="evenodd" />
      </svg>

      <div className="quiz-options" role="group" aria-label={t.options}>
        {round.options.map((uf) => (
          <button
            key={uf}
            type="button"
            disabled={picked !== null}
            className={picked === null ? undefined : uf === round.answer ? 'right' : uf === picked ? 'wrong' : undefined}
            onClick={() => answer(uf)}
          >
            {findState(uf).name}
          </button>
        ))}
      </div>

      {picked && (
        <div className="result">
          <div role="status">
            <p>
              <strong className={picked === round.answer ? undefined : 'quiz-wrong'}>
                {picked === round.answer ? t.right : t.wrong}
              </strong>
            </p>
            <p>{t.answer(state.name, state.capital, REGION_NAMES[language][state.region])}</p>
          </div>
          <BrazilMap selected={state.uf} />
          <button type="button" className="quiz-next" ref={nextButton} onClick={next}>
            {index + 1 < rounds.length ? t.next : t.finish}
          </button>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
