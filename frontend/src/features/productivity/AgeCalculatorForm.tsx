import { useState } from 'react';
import { calculateAge, type AgeResult } from '../../utils/ageCalculator';
import './productivity-shared.css';

export function AgeCalculatorForm() {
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
      setError(calc.error);
      setResult(null);
    }
  }

  return (
    <section className="productivity-form">
      <h3>Calculadora de idade</h3>

      <div className="productivity-row">
        <div>
          <label htmlFor="age-birth-date">Data de nascimento</label>
          <input id="age-birth-date" type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} />
        </div>
        <div>
          <label htmlFor="age-as-of-date">Calcular em relação a (opcional, padrão: hoje)</label>
          <input id="age-as-of-date" type="date" value={asOfDate} onChange={(event) => setAsOfDate(event.target.value)} />
        </div>
      </div>

      <div className="productivity-actions">
        <button type="button" onClick={handleCalculate} disabled={!birthDate}>
          Calcular
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <p>
            <strong>
              {result.age.years} ano(s), {result.age.months} mês(es) e {result.age.days} dia(s)
            </strong>
          </p>
          <p>Faltam {result.daysUntilNextBirthday} dia(s) para o próximo aniversário.</p>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
