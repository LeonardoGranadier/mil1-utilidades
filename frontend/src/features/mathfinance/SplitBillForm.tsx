import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import { formatReais } from '../../utils/formatReais';
import { splitBill } from '../../utils/splitBill';
import '../utils/local-tool-shared.css';

const TEXT = {
  pt: {
    heading: 'Dividir a conta',
    total: 'Total da conta, sem o serviço (R$)',
    service: 'Serviço (%)',
    people: 'Quantas pessoas',
    separate: 'Quem não bebeu paga menos',
    drinks: 'Quanto foi de bebida alcoólica (R$)',
    drinkers: 'Quantas pessoas beberam',
    submit: 'Dividir',
    errors: {
      total: 'Digite um total maior que zero.',
      service: 'O serviço deve ficar entre 0 e 100%.',
      people: 'Digite um número inteiro de pessoas, de 1 a 1000.',
      drinks: 'O valor da bebida deve ser maior que zero e não pode passar do total.',
      drinkers: 'Quem bebeu deve ser pelo menos 1 e no máximo o total de pessoas.',
    },
    each: 'Cada pessoa paga',
    drank: 'Quem bebeu paga',
    didNotDrink: 'Quem não bebeu paga',
    totalWithService: 'Total com serviço',
    leftover: (value: string) => `Os valores são arredondados para cima, para não faltar. Sobram ${value}.`,
    hint: 'Os 10% são opcionais: digite 0 para não pagar. O serviço é dividido conforme o consumo de cada um.',
  },
  en: {
    heading: 'Split the bill',
    total: 'Bill total, without service (R$)',
    service: 'Service (%)',
    people: 'How many people',
    separate: 'Who did not drink pays less',
    drinks: 'Amount spent on alcohol (R$)',
    drinkers: 'How many people drank',
    submit: 'Split',
    errors: {
      total: 'Enter a total above zero.',
      service: 'Service must be between 0 and 100%.',
      people: 'Enter a whole number of people, from 1 to 1000.',
      drinks: 'The amount for drinks must be above zero and cannot exceed the total.',
      drinkers: 'The number who drank must be at least 1 and at most the number of people.',
    },
    each: 'Each person pays',
    drank: 'Who drank pays',
    didNotDrink: 'Who did not drink pays',
    totalWithService: 'Total with service',
    leftover: (value: string) => `Amounts are rounded up so nothing is missing. ${value} is left over.`,
    hint: 'In Brazil the 10% service is optional: enter 0 to leave it out. Service follows what each person consumed.',
  },
};

export function SplitBillForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [total, setTotal] = useState('');
  const [service, setService] = useState('10');
  const [people, setPeople] = useState('2');
  const [separate, setSeparate] = useState(false);
  const [drinks, setDrinks] = useState('');
  const [drinkers, setDrinkers] = useState('1');
  const [submitted, setSubmitted] = useState(false);

  // Depois do primeiro clique o resultado acompanha os campos.
  const drinksValue = separate ? parseNumberInput(drinks) : 0;
  const result = splitBill({
    total: parseNumberInput(total),
    drinks: separate && drinksValue === 0 ? NaN : drinksValue,
    servicePercent: parseNumberInput(service),
    people: parseNumberInput(people),
    drinkers: separate ? parseNumberInput(drinkers) : parseNumberInput(people),
  });

  const field = (id: string, label: string, value: string, set: (value: string) => void, mode: 'decimal' | 'numeric') => (
    <div>
      <label htmlFor={`split-${id}`}>{label}</label>
      <input id={`split-${id}`} type="text" inputMode={mode} value={value} onChange={(event) => set(event.target.value)} />
    </div>
  );

  const lines = result.ok
    ? [
        ...(result.perNonDrinker === null
          ? [[t.each, formatReais(result.perDrinker)]]
          : [[t.drank, formatReais(result.perDrinker)], [t.didNotDrink, formatReais(result.perNonDrinker)]]),
        [t.totalWithService, formatReais(result.totalWithService)],
      ]
    : [];

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        {field('total', t.total, total, setTotal, 'decimal')}
        <div className="local-tool-row">
          {field('service', t.service, service, setService, 'decimal')}
          {field('people', t.people, people, setPeople, 'numeric')}
        </div>
        <label className="local-tool-checkbox">
          <input type="checkbox" checked={separate} onChange={(event) => setSeparate(event.target.checked)} />
          {t.separate}
        </label>
        {separate && (
          <div className="local-tool-row">
            {field('drinks', t.drinks, drinks, setDrinks, 'decimal')}
            {field('drinkers', t.drinkers, drinkers, setDrinkers, 'numeric')}
          </div>
        )}
        <div className="local-tool-actions">
          <button type="submit">{t.submit}</button>
        </div>
      </form>

      {submitted && !result.ok && <p className="error" role="alert">{t.errors[result.error]}</p>}

      {submitted && result.ok && (
        <div className="result" aria-live="polite">
          <dl className="local-tool-stats">
            {lines.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {result.leftover > 0 && <p className="hint">{t.leftover(formatReais(result.leftover))}</p>}
          <div className="local-tool-actions">
            <ShareButton key={lines.join()} text={lines.map(([label, value]) => `${label}: ${value}`).join('\n')} />
          </div>
        </div>
      )}
      <p className="hint">{t.hint}</p>
    </section>
  );
}
