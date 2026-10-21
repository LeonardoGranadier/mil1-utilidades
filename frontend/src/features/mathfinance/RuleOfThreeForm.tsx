import { useState } from 'react';
import { ruleOfThree, type ProportionKind } from '../../utils/ruleOfThree';
import './mathfinance-shared.css';
import { parseNumberInput } from '../../utils/normalizeNumberInput';

function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
}

export function RuleOfThreeForm() {
  const [kind, setKind] = useState<ProportionKind>('direct');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [c, setC] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState('');

  function handleCalculate() {
    const values = [a, b, c].map(parseNumberInput);
    if ([a, b, c].some((value) => value.trim() === '') || values.some(Number.isNaN)) {
      setError('Preencha os três campos com números válidos.');
      setResult(null);
      return;
    }
    const [numA, numB, numC] = values;
    const x = ruleOfThree(numA, numB, numC, kind);
    if (Number.isNaN(x)) {
      setError('Não é possível dividir por zero com esses valores.');
      setResult(null);
      return;
    }
    setError('');
    setResult(x);
  }

  return (
    <section className="mathfinance-form">
      <h3>Regra de três</h3>

      <label htmlFor="rule-of-three-kind">Tipo de proporção</label>
      <select id="rule-of-three-kind" value={kind} onChange={(event) => setKind(event.target.value as ProportionKind)}>
        <option value="direct">Direta (quanto mais, mais)</option>
        <option value="inverse">Inversa (quanto mais, menos)</option>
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

      <p className="hint">A está para B, assim como C está para X — informe A, B e C para descobrir X.</p>

      <div className="mathfinance-actions">
        <button type="button" onClick={handleCalculate}>
          Calcular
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
