import { useMemo, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getExpenses, getPoliticians, getVotes, type ExpenseGroup, type House, type Politician } from '../../services/congress';
import { searchPoliticians } from '../../utils/politicianSearch';
import { useLoad } from '../geography/useLoad';
import '../geography/geography.css';
import '../mathfinance/mathfinance-shared.css';
import './CongressForm.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: { deputies: 'Deputados federais', senators: 'Senadores' } satisfies Record<House, string>,
    name: 'Nome ou partido',
    state: 'Estado',
    all: 'Todos',
    start: 'Escreva um nome ou escolha um estado.',
    found: (count: number) => (count === 1 ? '1 pessoa encontrada' : `${count} pessoas encontradas`),
    none: 'Ninguém encontrado entre os que estão em exercício.',
    more: (count: number) => `E mais ${count}. Escreva mais do nome para reduzir a lista.`,
    back: '← Voltar para a lista',
    loading: 'Consultando…',
    unavailable: 'Não foi possível consultar agora. Tente de novo em instantes.',
    retry: 'Tentar de novo',
    page: { deputies: 'Página oficial na Câmara', senators: 'Página oficial no Senado' } satisfies Record<House, string>,
    expenses: 'Gastos',
    year: 'Ano',
    quota: 'Cota parlamentar',
    others: 'Fora da cota',
    total: 'Total',
    noExpenses: (year: number) => `Nenhum gasto registrado em ${year} até agora.`,
    expensesNote: {
      deputies:
        'A cota paga despesas do mandato, como passagens e escritório. Não inclui salário nem equipe de gabinete. O limite varia por estado, e notas recentes podem demorar a aparecer.',
      senators:
        'A cota paga despesas do mandato, como passagens e escritório. Não inclui salário nem equipe de gabinete. O limite varia por estado, e a Câmara conta os gastos de outro jeito: os números não são comparáveis.',
    } satisfies Record<House, string>,
    votes: 'Últimas votações no Plenário',
    vote: 'Voto',
    noRecord: 'Sem voto registrado',
    noVotes: 'Nenhuma votação com voto registrado no período.',
    inVote: 'Em votação',
    result: 'Resultado',
    votesNote:
      'Só entram votações em que cada voto é registrado. O voto vale para o que estava em votação naquele momento: "Sim" nem sempre é a favor do projeto. A falta de registro pode ter vários motivos, como licença, missão oficial ou não estar no cargo naquele dia.',
    hint: {
      deputies: 'Fonte: Dados Abertos da Câmara dos Deputados. Lista em ordem alfabética, sem ranking nem avaliação.',
      senators: 'Fonte: Dados Abertos do Senado Federal. Lista em ordem alfabética, sem ranking nem avaliação.',
    } satisfies Record<House, string>,
  },
  en: {
    locale: 'en-US',
    heading: { deputies: 'Federal deputies of Brazil', senators: 'Senators of Brazil' } satisfies Record<House, string>,
    name: 'Name or party',
    state: 'State',
    all: 'All',
    start: 'Type a name or choose a state.',
    found: (count: number) => (count === 1 ? '1 person found' : `${count} people found`),
    none: 'Nobody found among those currently in office.',
    more: (count: number) => `And ${count} more. Type more of the name to narrow the list.`,
    back: '← Back to the list',
    loading: 'Looking up…',
    unavailable: 'Could not look it up right now. Try again in a moment.',
    retry: 'Try again',
    page: { deputies: 'Official page at the Chamber', senators: 'Official page at the Senate' } satisfies Record<House, string>,
    expenses: 'Expenses',
    year: 'Year',
    quota: 'Parliamentary allowance',
    others: 'Outside the allowance',
    total: 'Total',
    noExpenses: (year: number) => `No expenses registered in ${year} so far.`,
    expensesNote: {
      deputies:
        'The allowance pays for costs of the office, such as travel and local offices. It does not include salary or staff. The limit varies by state, and recent receipts may take a while to show up.',
      senators:
        'The allowance pays for costs of the office, such as travel and local offices. It does not include salary or staff. The limit varies by state, and the Chamber counts expenses differently: the figures are not comparable.',
    } satisfies Record<House, string>,
    votes: 'Latest votes on the floor',
    vote: 'Vote',
    noRecord: 'No vote registered',
    noVotes: 'No votings with registered votes in the period.',
    inVote: 'Being voted',
    result: 'Result',
    votesNote:
      'Only votings where each vote is registered. The vote is about what was being voted at that moment: "Sim" (yes) is not always in favor of the bill. A missing vote can have many reasons, such as leave, an official mission or not being in office that day. Texts are in Portuguese, as published.',
    hint: {
      deputies: 'Source: Open Data of the Chamber of Deputies. Alphabetical list, with no ranking or rating.',
      senators: 'Source: Open Data of the Federal Senate. Alphabetical list, with no ranking or rating.',
    } satisfies Record<House, string>,
  },
};

const SHOWN = 30;
const FIRST_YEARS_BACK = 3;

// `useLoad` precisa de funções fixas; a chave leva a casa, a pessoa e o ano.
const loadList = (house: string) => getPoliticians(house as House);
const loadExpenses = (key: string) => {
  const [house, id, year] = key.split('/');
  return getExpenses(house as House, Number(id), Number(year));
};
const loadVotes = (key: string) => {
  const [house, id] = key.split('/');
  return getVotes(house as House, Number(id));
};

function Pending({ failed, retry }: { failed: boolean; retry: () => void }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  if (!failed) return <p role="status">{t.loading}</p>;
  return (
    <>
      <p className="error" role="alert">
        {t.unavailable}
      </p>
      <button type="button" onClick={retry}>
        {t.retry}
      </button>
    </>
  );
}

function ExpenseList({ title, group }: { title: string; group: ExpenseGroup }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const money = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });
  return (
    <>
      <h6>{title}</h6>
      <dl className="rates-list">
        {group.items.map(({ name, value }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{money(value)}</dd>
          </div>
        ))}
        <div className="congress-total">
          <dt>{t.total}</dt>
          <dd>{money(group.total)}</dd>
        </div>
      </dl>
    </>
  );
}

function Profile({ house, person }: { house: House; person: Politician }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [thisYear] = useState(() => new Date().getFullYear());
  const [year, setYear] = useState(thisYear);
  const expenses = useLoad(`${house}/${person.id}/${year}`, loadExpenses);
  const votes = useLoad(`${house}/${person.id}`, loadVotes);
  const groups = expenses.data
    ? ([
        [t.quota, expenses.data.quota],
        [t.others, expenses.data.others],
      ] as const).filter((entry): entry is readonly [string, ExpenseGroup] => Boolean(entry[1]?.items.length))
    : [];

  return (
    <div className="result">
      <div className="congress-person">
        <img src={person.photo} alt="" referrerPolicy="no-referrer" />
        <h4>
          {person.name}
          <small>{[person.party, person.state].filter(Boolean).join(' · ')}</small>
          <a href={person.page} target="_blank" rel="noreferrer">
            {t.page[house]}
          </a>
        </h4>
      </div>

      <h5>{t.expenses}</h5>
      <label htmlFor="congress-year">{t.year}</label>
      <select id="congress-year" value={year} onChange={(event) => setYear(Number(event.target.value))}>
        {Array.from({ length: FIRST_YEARS_BACK + 1 }, (_, index) => thisYear - index).map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>
      {!expenses.data ? (
        <Pending failed={expenses.failed} retry={expenses.retry} />
      ) : groups.length === 0 ? (
        <p>{t.noExpenses(year)}</p>
      ) : (
        groups.map(([title, group]) => <ExpenseList key={title} title={title} group={group} />)
      )}
      <p className="congress-note">{t.expensesNote[house]}</p>

      <h5>{t.votes}</h5>
      {!votes.data ? (
        <Pending failed={votes.failed} retry={votes.retry} />
      ) : votes.data.length === 0 ? (
        <p>{t.noVotes}</p>
      ) : (
        <ul className="congress-votes">
          {votes.data.map((item) => (
            <li key={item.id}>
              <p>
                <strong>{item.bill}</strong>{' '}
                {new Date(`${item.date}T00:00Z`).toLocaleDateString(t.locale, { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
              <p>{item.summary}</p>
              <p className="congress-vote">
                {t.vote}: <strong>{item.vote ?? t.noRecord}</strong>
              </p>
              {item.question && (
                <small>
                  {t.inVote}: {item.question}
                </small>
              )}
              {item.result && (
                <small>
                  {t.result}: {item.result}
                </small>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="congress-note">{t.votesNote}</p>
    </div>
  );
}

function CongressForm({ house }: { house: House }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [query, setQuery] = useState('');
  const [state, setState] = useState('');
  const [person, setPerson] = useState<Politician | null>(null);
  const { data, failed, retry } = useLoad(house, loadList);

  const states = useMemo(() => [...new Set((data ?? []).map((item) => item.state).filter(Boolean))].sort(), [data]);
  const found = useMemo(() => searchPoliticians(data ?? [], query, state), [data, query, state]);
  const idle = query.trim() === '' && state === '';

  return (
    <section className="geography-form">
      <h3>{t.heading[house]}</h3>

      {!data ? (
        <Pending failed={failed} retry={retry} />
      ) : person ? (
        <>
          <button type="button" className="congress-back" onClick={() => setPerson(null)}>
            {t.back}
          </button>
          <Profile house={house} person={person} />
        </>
      ) : (
        <>
          <label htmlFor="congress-name">{t.name}</label>
          <input id="congress-name" type="search" autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value)} />
          <label htmlFor="congress-state">{t.state}</label>
          <select id="congress-state" value={state} onChange={(event) => setState(event.target.value)}>
            <option value="">{t.all}</option>
            {states.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <p role="status">{idle ? t.start : found.length === 0 ? t.none : t.found(found.length)}</p>
          <ul className="congress-list">
            {found.slice(0, SHOWN).map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => setPerson(item)}>
                  <img src={item.photo} alt="" loading="lazy" referrerPolicy="no-referrer" />
                  <span>
                    {item.name}
                    <small>{[item.party, item.state].filter(Boolean).join(' · ')}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {found.length > SHOWN && <p>{t.more(found.length - SHOWN)}</p>}
        </>
      )}

      <p className="hint">{t.hint[house]}</p>
    </section>
  );
}

export const DeputiesForm = () => <CongressForm house="deputies" />;
export const SenatorsForm = () => <CongressForm house="senators" />;
