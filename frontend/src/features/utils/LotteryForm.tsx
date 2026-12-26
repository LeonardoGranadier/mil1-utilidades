import { useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getLotteryResult } from '../../services/publicData';
import { findTier, LOTTERIES, parseBet, type LotteryId, type LotteryResult } from '../../utils/lottery';
import './LotteryForm.css';

type FormState = { phase: 'idle' } | { phase: 'loading' } | { phase: 'result'; data: LotteryResult } | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Resultado das loterias',
    lottery: 'Loteria',
    contest: 'Concurso (vazio = último)',
    submit: 'Ver resultado',
    submitting: 'Consultando…',
    invalidContest: 'O concurso deve ser um número, como 3000.',
    notFound: 'Não foi possível trazer esse concurso. Confira se o número existe e já foi sorteado, ou tente de novo em instantes.',
    unavailable: 'A Caixa não respondeu agora. Verifique sua internet e tente de novo.',
    drawn: (contest: number, date: string) => `Concurso ${contest}, de ${date}`,
    draw: (number: number) => `${number}º sorteio`,
    clovers: 'Trevos',
    team: 'Time do Coração',
    month: 'Mês da Sorte',
    accumulated: 'Acumulou!',
    tier: 'Faixa',
    winners: 'Ganhadores',
    prize: 'Prêmio',
    next: 'Próximo concurso',
    estimate: 'prêmio estimado de',
    bet: 'Confira sua aposta',
    betHelp: (min: number, max: number) =>
      min === max ? `Digite as ${min} dezenas, separadas por espaço.` : `Digite de ${min} a ${max} dezenas, separadas por espaço.`,
    check: 'Conferir',
    betErrors: {
      count: (min: number, max: number) => (min === max ? `A aposta precisa ter ${min} dezenas.` : `A aposta precisa ter de ${min} a ${max} dezenas.`),
      range: (min: number, max: number) => `As dezenas desta loteria vão de ${min} a ${max}.`,
      duplicate: 'Há dezenas repetidas na aposta.',
    },
    hits: (hits: number) => `${hits} ${hits === 1 ? 'acerto' : 'acertos'}`,
    hasPrize: 'Essa quantidade de acertos é uma faixa premiada.',
    noPrize: 'Essa quantidade de acertos não é premiada.',
    extraPrize: { timemania: 'Acertar o Time do Coração também dá prêmio.', diadesorte: 'Acertar o Mês da Sorte também dá prêmio.' },
    checkClovers: 'Na +Milionária, o prêmio também depende dos trevos: compare com a tabela.',
    hint: 'Fonte: Caixa, consultada direto pelo seu navegador. Sua aposta não sai do seu aparelho. Confira sempre o bilhete nos canais oficiais da Caixa.',
  },
  en: {
    locale: 'en-US',
    heading: 'Brazilian lottery results',
    lottery: 'Lottery',
    contest: 'Draw number (empty = latest)',
    submit: 'See result',
    submitting: 'Looking up…',
    invalidContest: 'The draw must be a number, such as 3000.',
    notFound: 'Could not get that draw. Check that the number exists and has already been drawn, or try again in a moment.',
    unavailable: 'Caixa did not respond right now. Check your connection and try again.',
    drawn: (contest: number, date: string) => `Draw ${contest}, on ${date}`,
    draw: (number: number) => `Draw ${number} of 2`,
    clovers: 'Clovers',
    team: 'Team of the Heart',
    month: 'Lucky Month',
    accumulated: 'Rollover!',
    tier: 'Tier',
    winners: 'Winners',
    prize: 'Prize',
    next: 'Next draw',
    estimate: 'estimated prize of',
    bet: 'Check your ticket',
    betHelp: (min: number, max: number) =>
      min === max ? `Enter the ${min} numbers, separated by spaces.` : `Enter ${min} to ${max} numbers, separated by spaces.`,
    check: 'Check',
    betErrors: {
      count: (min: number, max: number) => (min === max ? `The ticket needs ${min} numbers.` : `The ticket needs ${min} to ${max} numbers.`),
      range: (min: number, max: number) => `Numbers in this lottery go from ${min} to ${max}.`,
      duplicate: 'There are repeated numbers on the ticket.',
    },
    hits: (hits: number) => `${hits} ${hits === 1 ? 'match' : 'matches'}`,
    hasPrize: 'That number of matches is a prize tier.',
    noPrize: 'That number of matches does not win a prize.',
    extraPrize: { timemania: 'Matching the Team of the Heart also wins a prize.', diadesorte: 'Matching the Lucky Month also wins a prize.' },
    checkClovers: 'In +Milionária the prize also depends on the clovers: compare with the table.',
    hint: "Source: Caixa, looked up directly by your browser. Your ticket never leaves your device. Always check the ticket through Caixa's official channels.",
  },
};

/** A Caixa manda "26/12/2026"; em inglês vira "Dec 26, 2026", para não
 * confundir dia com mês. */
function formatDate(date: string, locale: string): string {
  const [day, month, year] = date.split('/').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(locale, locale === 'pt-BR' ? undefined : { dateStyle: 'medium' });
}

function translateTier(description: string, language: 'pt' | 'en'): string {
  if (language === 'pt') return description;
  return description
    .replace('acertos', 'matches')
    .replace('1 ou nenhum trevo', '1 or no clover')
    .replace(/trevos/, 'clovers')
    .replace(/trevo\b/, 'clover')
    .replace('Time do Coração', 'Team of the Heart')
    .replace('Mês da Sorte', 'Lucky Month');
}

const pad = (number: number) => String(number).padStart(2, '0');

export function LotteryForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [lottery, setLottery] = useState<LotteryId>('megasena');
  const [contest, setContest] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [bet, setBet] = useState('');
  const [checked, setChecked] = useState<ReturnType<typeof parseBet> | null>(null);
  // Descarta a resposta de uma loteria que já não é a escolhida.
  const requestId = useRef(0);

  function reset() {
    requestId.current += 1;
    setState({ phase: 'idle' });
    setChecked(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    reset();
    const typed = contest.trim();
    if (typed && !/^[1-9]\d{0,5}$/.test(typed)) {
      setState({ phase: 'error', message: t.invalidContest });
      return;
    }

    const id = requestId.current;
    setState({ phase: 'loading' });
    try {
      const data = await getLotteryResult(lottery, typed ? Number(typed) : undefined);
      if (id === requestId.current) setState({ phase: 'result', data });
    } catch {
      if (id === requestId.current) setState({ phase: 'error', message: typed ? t.notFound : t.unavailable });
    }
  }

  const rules = LOTTERIES[lottery];
  const isBusy = state.phase === 'loading';
  const money = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });
  const picked = checked && 'numbers' in checked ? checked.numbers : null;

  return (
    <section className="lottery-form">
      <h3>{t.heading}</h3>

      <form className="lottery-search" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="lottery-id">{t.lottery}</label>
          <select
            id="lottery-id"
            value={lottery}
            onChange={(event) => {
              setLottery(event.target.value as LotteryId);
              setContest('');
              setBet('');
              reset();
            }}
          >
            {Object.entries(LOTTERIES).map(([id, { name }]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="lottery-contest">{t.contest}</label>
          <input
            id="lottery-contest"
            type="text"
            inputMode="numeric"
            value={contest}
            onChange={(event) => setContest(event.target.value)}
          />
        </div>
        <button type="submit" disabled={isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && (
        <p className="error" role="alert">
          {state.message}
        </p>
      )}

      {state.phase === 'result' && (
        <div className="result">
          <p className="lottery-title">
            <strong>{rules.name}</strong> · {t.drawn(state.data.contest, formatDate(state.data.date, t.locale))}
          </p>

          {state.data.draws.map((draw, drawIndex) => {
            const hits = picked?.filter((number) => draw.numbers.includes(number)).length;
            return (
              <div key={drawIndex}>
                {state.data.draws.length > 1 && <h4>{t.draw(drawIndex + 1)}</h4>}
                <ul className="lottery-balls">
                  {draw.numbers.map((number) => (
                    <li key={number} className={picked?.includes(number) ? 'hit' : undefined}>
                      {pad(number)}
                    </li>
                  ))}
                </ul>
                {hits !== undefined && (
                  <p className="lottery-hits" role="status">
                    <strong>{t.hits(hits)}.</strong>{' '}
                    {lottery === 'maismilionaria' ? t.checkClovers : findTier(draw.tiers, hits) ? t.hasPrize : t.noPrize}{' '}
                    {(lottery === 'timemania' || lottery === 'diadesorte') && t.extraPrize[lottery]}
                  </p>
                )}
                {drawIndex === 0 && state.data.clovers.length > 0 && (
                  <p>
                    {t.clovers}: <strong>{state.data.clovers.join(', ')}</strong>
                  </p>
                )}
                {drawIndex === 0 && state.data.extra && (
                  <p>
                    {lottery === 'timemania' ? t.team : t.month}: <strong>{state.data.extra}</strong>
                  </p>
                )}
                {draw.tiers.length > 0 && (
                  <div className="lottery-table">
                    <table>
                      <thead>
                        <tr>
                          <th>{t.tier}</th>
                          <th>{t.winners}</th>
                          <th>{t.prize}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {draw.tiers.map((tier) => (
                          <tr key={tier.description}>
                            <td>{translateTier(tier.description, language)}</td>
                            <td>{tier.winners.toLocaleString(t.locale)}</td>
                            <td>{tier.winners > 0 ? money(tier.prize) : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}

          {state.data.accumulated && (
            <p>
              <strong>{t.accumulated}</strong>
            </p>
          )}
          {state.data.nextDate && (
            <p>
              {t.next}: <strong>{formatDate(state.data.nextDate, t.locale)}</strong>
              {state.data.nextEstimate !== null && (
                <>
                  , {t.estimate} <strong>{money(state.data.nextEstimate)}</strong>
                </>
              )}
            </p>
          )}

          <form
            className="lottery-bet"
            onSubmit={(event) => {
              event.preventDefault();
              setChecked(parseBet(bet, lottery));
            }}
          >
            <label htmlFor="lottery-bet">{t.bet}</label>
            <input
              id="lottery-bet"
              type="text"
              autoComplete="off"
              aria-describedby="lottery-bet-help"
              value={bet}
              onChange={(event) => {
                setBet(event.target.value);
                setChecked(null);
              }}
            />
            <button type="submit">{t.check}</button>
            <p id="lottery-bet-help" className="hint">
              {t.betHelp(rules.minPicks, rules.maxPicks)}
            </p>
          </form>
          {checked && 'error' in checked && (
            <p className="error" role="alert">
              {checked.error === 'count' && t.betErrors.count(rules.minPicks, rules.maxPicks)}
              {checked.error === 'range' && t.betErrors.range(rules.min, rules.max)}
              {checked.error === 'duplicate' && t.betErrors.duplicate}
            </p>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
