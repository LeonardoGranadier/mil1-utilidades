import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { dateDifference, type DateDifference } from '../../utils/dateDifference';
import './productivity-shared.css';

// Texto de dentro do formulário (ADR-074, rodada da categoria Produtividade)
// — mesmo padrão de ADR-068/069/073. O único erro de `dateDifference` (datas
// inválidas) não chega pela tela — os dois campos são `type="date"` e o
// botão fica desabilitado vazio —, mas, se chegar, sai no idioma da tela.
const TEXT = {
  pt: {
    heading: 'Diferença entre datas',
    start: 'Data inicial',
    end: 'Data final',
    calculate: 'Calcular',
    invalidDates: 'Datas inválidas.',
    breakdown: (years: number, months: number, days: number) => `${years} ano(s), ${months} mês(es) e ${days} dia(s)`,
    total: (totalDays: number) => `Total: ${totalDays} dias corridos`,
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Date difference',
    start: 'Start date',
    end: 'End date',
    calculate: 'Calculate',
    invalidDates: 'Invalid dates.',
    breakdown: (years: number, months: number, days: number) => `${years} year(s), ${months} month(s) and ${days} day(s)`,
    total: (totalDays: number) => `Total: ${totalDays} calendar days`,
    hint: 'Runs entirely in your browser — nothing is sent to our servers.',
  },
};

export function DateDifferenceForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [result, setResult] = useState<DateDifference | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const calc = dateDifference(start, end);
    if (calc.ok) {
      setError('');
      setResult(calc.diff);
    } else {
      setError(t.invalidDates);
      setResult(null);
    }
  }

  return (
    <section className="productivity-form">
      <h3>{t.heading}</h3>

      <div className="productivity-row">
        <div>
          <label htmlFor="date-diff-start">{t.start}</label>
          <input id="date-diff-start" type="date" value={start} onChange={(event) => setStart(event.target.value)} />
        </div>
        <div>
          <label htmlFor="date-diff-end">{t.end}</label>
          <input id="date-diff-end" type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
        </div>
      </div>

      <div className="productivity-actions">
        <button type="button" onClick={handleCalculate} disabled={!start || !end}>
          {t.calculate}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>
            <strong>{t.breakdown(result.years, result.months, result.days)}</strong>
          </p>
          <p>{t.total(result.totalDays)}</p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
