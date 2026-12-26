import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLanguage } from '../../context/useLanguage';
import type { QuizRound } from '../../utils/quiz';
import './geography.css';

const TEXT = {
  pt: {
    round: (current: number, total: number) => `Rodada ${current} de ${total}`,
    score: (score: number) => `${score} ${score === 1 ? 'acerto' : 'acertos'}`,
    options: 'Opções',
    right: 'Acertou!',
    wrong: 'Não foi dessa vez.',
    next: 'Próxima',
    finish: 'Ver resultado',
    final: (score: number, total: number) => `Você acertou ${score} de ${total}`,
    messages: ['Perfeito!', 'Muito bom! Faltou pouco.', 'Bom começo. Tente de novo!', 'Não desanime. Tente de novo!'],
    again: 'Jogar de novo',
  },
  en: {
    round: (current: number, total: number) => `Round ${current} of ${total}`,
    score: (score: number) => `${score} correct`,
    options: 'Options',
    right: 'Correct!',
    wrong: 'Not this time.',
    next: 'Next',
    finish: 'See result',
    final: (score: number, total: number) => `You got ${score} out of ${total}`,
    messages: ['Perfect!', 'Very good! Almost there.', 'Good start. Try again!', "Don't give up. Try again!"],
    again: 'Play again',
  },
};

interface QuizGameProps {
  /** Sorteia uma partida; chamado ao abrir e a cada "Jogar de novo". */
  deal: () => QuizRound[];
  nameOf: (id: string) => string;
  /** A imagem ou pergunta. Não pode revelar a resposta em texto. */
  picture: (id: string) => ReactNode;
  explain: (id: string) => string;
  /** Aparece junto da resposta. */
  extra?: (id: string) => ReactNode;
}

/** Para recomeçar com outro sorteio (ex.: outro continente), troque a `key`. */
export function QuizGame({ deal, nameOf, picture, explain, extra }: QuizGameProps) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [rounds, setRounds] = useState(deal);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const nextButton = useRef<HTMLButtonElement>(null);

  // Os botões de opção são desativados ao responder; sem isto, quem joga
  // pelo teclado perderia o foco a cada rodada.
  useEffect(() => {
    if (picked) nextButton.current?.focus({ preventScroll: true });
  }, [picked]);

  if (index >= rounds.length) {
    const ratio = score / rounds.length;
    return (
      <>
        <div className="result" role="status">
          <p className="quiz-final">
            <strong>{t.final(score, rounds.length)}</strong>
          </p>
          <p>{t.messages[ratio === 1 ? 0 : ratio >= 0.7 ? 1 : ratio >= 0.4 ? 2 : 3]}</p>
        </div>
        <button
          type="button"
          className="quiz-next"
          onClick={() => {
            setRounds(deal());
            setIndex(0);
            setScore(0);
          }}
        >
          {t.again}
        </button>
      </>
    );
  }

  const { answer, options } = rounds[index];

  return (
    <>
      <p className="quiz-progress">
        <span>{t.round(index + 1, rounds.length)}</span>
        <strong>{t.score(score)}</strong>
      </p>

      {picture(answer)}

      <div className="quiz-options" role="group" aria-label={t.options}>
        {options.map((id) => (
          <button
            key={id}
            type="button"
            disabled={picked !== null}
            className={picked === null ? undefined : id === answer ? 'right' : id === picked ? 'wrong' : undefined}
            onClick={() => {
              setPicked(id);
              if (id === answer) setScore((value) => value + 1);
            }}
          >
            {nameOf(id)}
          </button>
        ))}
      </div>

      {picked && (
        <div className="result">
          <div role="status">
            <p>
              <strong className={picked === answer ? undefined : 'quiz-wrong'}>{picked === answer ? t.right : t.wrong}</strong>
            </p>
            <p>{explain(answer)}</p>
          </div>
          {extra?.(answer)}
          <button
            type="button"
            className="quiz-next"
            ref={nextButton}
            onClick={() => {
              setPicked(null);
              setIndex((value) => value + 1);
            }}
          >
            {index + 1 < rounds.length ? t.next : t.finish}
          </button>
        </div>
      )}
    </>
  );
}
