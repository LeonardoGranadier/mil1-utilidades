import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getRates } from '../../services/publicData';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import { compareSavings, type SavingsResult } from '../../utils/savings';
import './mathfinance-shared.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Poupança ou CDB',
    amount: 'Valor (R$)',
    months: 'Prazo (meses)',
    share: 'O CDB paga quanto do CDI? (%)',
    submit: 'Comparar',
    submitting: 'Consultando…',
    invalidAmount: 'Digite um valor maior que zero.',
    invalidMonths: 'Digite um prazo de 1 a 360 meses, sem vírgula.',
    invalidShare: 'Digite a porcentagem do CDI, de 1 a 300.',
    unavailable: 'Não foi possível consultar o Banco Central agora. Verifique sua internet e tente de novo.',
    cdbWins: (value: string) => `O CDB rende ${value} a mais`,
    savingsWins: (value: string) => `A poupança rende ${value} a mais`,
    tie: 'Os dois rendem o mesmo',
    savings: 'Poupança',
    cdb: 'CDB, já sem o imposto',
    tax: (rate: string) => `Imposto de renda do CDB (${rate} do rendimento)`,
    breakEven: 'O CDB empata com a poupança pagando',
    ofCdi: 'do CDI',
    rates: (cdi: string, savings: string) => `Taxas de hoje: CDI de ${cdi} ao ano e poupança de ${savings} ao mês.`,
    hint: 'Simulação com as taxas de hoje paradas; na prática, elas mudam. Não é recomendação de investimento. O valor que você digita não sai do seu navegador.',
  },
  en: {
    locale: 'en-US',
    heading: 'Savings account or CDB',
    amount: 'Amount (R$)',
    months: 'Term (months)',
    share: 'What share of the CDI does the CDB pay? (%)',
    submit: 'Compare',
    submitting: 'Looking up…',
    invalidAmount: 'Enter an amount greater than zero.',
    invalidMonths: 'Enter a term from 1 to 360 whole months.',
    invalidShare: 'Enter the share of the CDI, from 1 to 300.',
    unavailable: "Could not reach Brazil's Central Bank right now. Check your connection and try again.",
    cdbWins: (value: string) => `The CDB earns ${value} more`,
    savingsWins: (value: string) => `The savings account earns ${value} more`,
    tie: 'Both earn the same',
    savings: 'Savings account',
    cdb: 'CDB, after tax',
    tax: (rate: string) => `Income tax on the CDB (${rate} of the earnings)`,
    breakEven: 'The CDB ties with savings when it pays',
    ofCdi: 'of the CDI',
    rates: (cdi: string, savings: string) => `Rates today: CDI at ${cdi} per year and savings at ${savings} per month.`,
    hint: 'Simulation with the rates of today held constant; in practice, they change. This is not investment advice. The amount you type stays in your browser.',
  },
};

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'result'; data: SavingsResult; cdi: number; savings: number }
  | { phase: 'error'; message: 'invalidAmount' | 'invalidMonths' | 'invalidShare' | 'unavailable' };

export function SavingsForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [values, setValues] = useState({ amount: '', months: '12', share: '100' });
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const amount = parseNumberInput(values.amount);
    const months = parseNumberInput(values.months);
    const cdiShare = parseNumberInput(values.share.replace('%', ''));
    // `!(x > 0)` também pega NaN.
    if (!(amount > 0)) return setState({ phase: 'error', message: 'invalidAmount' });
    if (!(Number.isInteger(months) && months >= 1 && months <= 360)) return setState({ phase: 'error', message: 'invalidMonths' });
    if (!(cdiShare >= 1 && cdiShare <= 300)) return setState({ phase: 'error', message: 'invalidShare' });

    setState({ phase: 'loading' });
    try {
      const { cdi, savings } = await getRates(['cdi', 'savings']);
      if (!cdi || !savings) throw new Error('Missing rate');
      setState({
        phase: 'result',
        data: compareSavings({ amount, months, cdiShare, cdi: cdi.value, savings: savings.value }),
        cdi: cdi.value,
        savings: savings.value,
      });
    } catch {
      setState({ phase: 'error', message: 'unavailable' });
    }
  }

  const isBusy = state.phase === 'loading';
  const money = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });
  const percent = (value: number, digits = 2) => `${value.toLocaleString(t.locale, { maximumFractionDigits: digits })}%`;

  const field = (name: keyof typeof values, label: string) => (
    <div>
      <label htmlFor={`savings-${name}`}>{label}</label>
      <input
        id={`savings-${name}`}
        type="text"
        inputMode={name === 'months' ? 'numeric' : 'decimal'}
        value={values[name]}
        onChange={(event) => {
          setValues({ ...values, [name]: event.target.value });
          setState({ phase: 'idle' });
        }}
      />
    </div>
  );
  const row = (label: string, value: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );

  function verdict({ cdbTotal, savingsTotal }: SavingsResult) {
    // Arredonda cada total antes, para a diferença fechar com os valores na tela.
    const difference = (Math.round(cdbTotal * 100) - Math.round(savingsTotal * 100)) / 100;
    if (difference === 0) return t.tie;
    return difference > 0 ? t.cdbWins(money(difference)) : t.savingsWins(money(-difference));
  }

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <fieldset disabled={isBusy} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
          <div className="mathfinance-row">
            {field('amount', t.amount)}
            {field('months', t.months)}
          </div>
          {field('share', t.share)}
          <div className="mathfinance-actions">
            <button type="submit">{isBusy ? t.submitting : t.submit}</button>
          </div>
        </fieldset>
      </form>

      {state.phase === 'error' && (
        <p className="error" role="alert">
          {t[state.message]}
        </p>
      )}

      {state.phase === 'result' && (
        <div className="result" aria-live="polite">
          <p>
            <strong>{verdict(state.data)}</strong>
          </p>
          <dl className="rates-list">
            {row(t.savings, money(state.data.savingsTotal))}
            {row(t.cdb, money(state.data.cdbTotal))}
            {row(t.tax(percent(state.data.taxRate * 100, 1)), money(state.data.tax))}
            {row(t.breakEven, `${percent(state.data.breakEven, 0)} ${t.ofCdi}`)}
          </dl>
          <p>{t.rates(percent(state.cdi), percent(state.savings, 4))}</p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
