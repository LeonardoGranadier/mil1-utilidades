import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { calculateAge, type AgeCalcErrorReason, type AgeResult } from '../../utils/ageCalculator';
import './productivity-shared.css';

// Texto de dentro do formulário (ADR-074, rodada da categoria Produtividade)
// — mesmo padrão de ADR-068/069/073. Erros vêm de `calculateAge` como `reason`
// estável, traduzido aqui.
const TEXT = {
  pt: {
    heading: 'Calculadora de idade',
    birthDate: 'Data de nascimento',
    asOfDate: 'Calcular em relação a (opcional, padrão: hoje)',
    calculate: 'Calcular',
    errors: {
      'invalid-birth': 'Data de nascimento inválida.',
      'invalid-as-of': 'Data de referência inválida.',
      'future-birth': 'A data de nascimento não pode ser no futuro.',
    } satisfies Record<AgeCalcErrorReason, string>,
    age: (years: number, months: number, days: number) => `${years} ano(s), ${months} mês(es) e ${days} dia(s)`,
    nextBirthday: (days: number) => `Faltam ${days} dia(s) para o próximo aniversário.`,
    birthdayToday: 'Hoje é o aniversário! 🎉',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Age calculator',
    birthDate: 'Date of birth',
    asOfDate: 'Calculate as of (optional, default: today)',
    calculate: 'Calculate',
    errors: {
      'invalid-birth': 'Invalid date of birth.',
      'invalid-as-of': 'Invalid reference date.',
      'future-birth': 'The date of birth cannot be in the future.',
    } satisfies Record<AgeCalcErrorReason, string>,
    age: (years: number, months: number, days: number) => `${years} year(s), ${months} month(s) and ${days} day(s)`,
    nextBirthday: (days: number) => `${days} day(s) until the next birthday.`,
    birthdayToday: 'Today is the birthday! 🎉',
    hint: 'Runs entirely in your browser — nothing is sent to our servers.',
  },
};

export function AgeCalculatorForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [birthDate, setBirthDate] = useState('');
  const [asOfDate, setAsOfDate] = useState('');
  const [result, setResult] = useState<AgeResult | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const calc = calculateAge(birthDate, asOfDate || undefined);
    if (calc.ok) {
      setError('');
      setResult(calc.result);
    } else {
      setError(t.errors[calc.reason]);
      setResult(null);
    }
  }

  return (
    <section className="productivity-form">
      <h3>{t.heading}</h3>

      <div className="productivity-row">
        <div>
          <label htmlFor="age-birth-date">{t.birthDate}</label>
          <input id="age-birth-date" type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} />
        </div>
        <div>
          <label htmlFor="age-as-of-date">{t.asOfDate}</label>
          <input id="age-as-of-date" type="date" value={asOfDate} onChange={(event) => setAsOfDate(event.target.value)} />
        </div>
      </div>

      <div className="productivity-actions">
        <button type="button" onClick={handleCalculate} disabled={!birthDate}>
          {t.calculate}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>
            <strong>{t.age(result.age.years, result.age.months, result.age.days)}</strong>
          </p>
          <p>{result.daysUntilNextBirthday === 0 ? t.birthdayToday : t.nextBirthday(result.daysUntilNextBirthday)}</p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
