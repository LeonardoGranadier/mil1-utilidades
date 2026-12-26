import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ruleOfThree, type ProportionKind } from '../../utils/ruleOfThree';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Regra de três',
    kind: 'Tipo de proporção',
    direct: 'Direta (quanto mais, mais)',
    inverse: 'Inversa (quanto mais, menos)',
    calculate: 'Calcular',
    error: 'Preencha os três campos com números válidos.',
    zero: 'Não é possível dividir por zero com esses valores.',
    hint: 'A está para B, assim como C está para X — informe A, B e C para descobrir X.',
  },
  en: {
    locale: 'en-US',
    heading: 'Rule of three',
    kind: 'Type of proportion',
    direct: 'Direct (more means more)',
    inverse: 'Inverse (more means less)',
    calculate: 'Calculate',
    error: 'Fill in the three fields with valid numbers.',
    zero: 'These values would lead to a division by zero.',
    hint: 'A is to B as C is to X. Enter A, B and C to find X.',
  },
};

export function RuleOfThreeForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [kind, setKind] = useState<ProportionKind>('direct');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [c, setC] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState('');
  const formatNumber = (value: number) => value.toLocaleString(t.locale, { maximumFractionDigits: 4 });

  function handleCalculate() {
    const values = [a, b, c].map(parseNumberInput);
    if ([a, b, c].some((value) => value.trim() === '') || values.some(Number.isNaN)) {
      setError(t.error);
      setResult(null);
      return;
    }
    const [numA, numB, numC] = values;
    const x = ruleOfThree(numA, numB, numC, kind);
    if (Number.isNaN(x)) {
      setError(t.zero);
      setResult(null);
      return;
    }
    setError('');
    setResult(x);
  }

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <label htmlFor="rule-of-three-kind">{t.kind}</label>
      <select id="rule-of-three-kind" value={kind} onChange={(event) => setKind(event.target.value as ProportionKind)}>
        <option value="direct">{t.direct}</option>
        <option value="inverse">{t.inverse}</option>
      </select>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="rule-of-three-a">A</label>
          <input id="rule-of-three-a" type="text" inputMode="decimal" value={a} onChange={(event) => setA(event.target.value)} />
        </div>
        <div>
          <label htmlFor="rule-of-three-b">B</label>
          <input id="rule-of-three-b" type="text" inputMode="decimal" value={b} onChange={(event) => setB(event.target.value)} />
        </div>
        <div>
          <label htmlFor="rule-of-three-c">C</label>
          <input id="rule-of-three-c" type="text" inputMode="decimal" value={c} onChange={(event) => setC(event.target.value)} />
        </div>
      </div>

      <p className="hint">{t.hint}</p>

      <div className="mathfinance-actions">
        <button type="button" onClick={handleCalculate}>
          {t.calculate}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result !== null && (
        <div className="result">
          <p>
            X = <strong>{formatNumber(result)}</strong>
          </p>
        </div>
      )}
    </section>
  );
}
