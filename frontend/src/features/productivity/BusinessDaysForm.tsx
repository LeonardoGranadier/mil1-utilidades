import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { countBusinessDays } from '../../utils/businessDays';
import './productivity-shared.css';

// Texto de dentro do formulário (ADR-074, rodada da categoria Produtividade)
// — mesmo padrão de ADR-068/069/073. Mesmo caso da diferença entre datas: o
// único erro do util (datas inválidas) sai no idioma da tela.
const TEXT = {
  pt: {
    heading: 'Dias úteis entre datas',
    start: 'Data inicial',
    end: 'Data final',
    calculate: 'Calcular',
    invalidDates: 'Datas inválidas.',
    businessDays: 'Dias úteis:',
    weekendDays: 'Fins de semana:',
    hintBefore: 'Conta segunda a sexta entre as duas datas (inclusive) — ',
    hintStrong: 'não considera feriados',
    hintAfter: '. Roda inteiro no seu navegador.',
  },
  en: {
    heading: 'Business days',
    start: 'Start date',
    end: 'End date',
    calculate: 'Calculate',
    invalidDates: 'Invalid dates.',
    businessDays: 'Business days:',
    weekendDays: 'Weekend days:',
    hintBefore: 'Counts Monday to Friday between the two dates (inclusive) — ',
    hintStrong: 'holidays are not considered',
    hintAfter: '. Runs entirely in your browser.',
  },
};

export function BusinessDaysForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [result, setResult] = useState<{ businessDays: number; weekendDays: number } | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const calc = countBusinessDays(start, end);
    if (calc.ok) {
      setError('');
      setResult(calc);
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
          <label htmlFor="business-days-start">{t.start}</label>
          <input id="business-days-start" type="date" value={start} onChange={(event) => setStart(event.target.value)} />
        </div>
        <div>
          <label htmlFor="business-days-end">{t.end}</label>
          <input id="business-days-end" type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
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
            {t.businessDays} <strong>{result.businessDays}</strong>
          </p>
          <p>
            {t.weekendDays} {result.weekendDays}
          </p>
        </div>
      )}

      <p className="hint">
        {t.hintBefore}
        <strong>{t.hintStrong}</strong>
        {t.hintAfter}
      </p>
    </section>
  );
}
