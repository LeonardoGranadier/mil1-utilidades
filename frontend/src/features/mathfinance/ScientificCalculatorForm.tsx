import { Fragment, useState } from 'react';
import {
  applyUnaryFunction,
  backspace,
  calculateEquals,
  clearAll,
  initialCalculatorState,
  inputDecimalPoint,
  inputDigit,
  setOperator,
  toggleAngleMode,
  toggleSign,
  type BinaryOperator,
  type CalculatorState,
  type UnaryFunction,
} from '../../utils/scientificCalculator';
import './ScientificCalculatorForm.css';
import './mathfinance-shared.css';

const DIGIT_ROWS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
];

const OPERATORS: BinaryOperator[] = ['÷', '×', '-', '+'];

const FUNCTIONS: { fn: UnaryFunction; label: string }[] = [
  { fn: 'sin', label: 'sin' },
  { fn: 'cos', label: 'cos' },
  { fn: 'tan', label: 'tan' },
  { fn: 'sqrt', label: '√' },
  { fn: 'square', label: 'x²' },
  { fn: 'log', label: 'log' },
  { fn: 'ln', label: 'ln' },
  { fn: 'inverse', label: '1/x' },
  { fn: 'pi', label: 'π' },
  { fn: 'e', label: 'e' },
];

export function ScientificCalculatorForm() {
  const [state, setState] = useState<CalculatorState>(initialCalculatorState);

  return (
    <section className="mathfinance-form">
      <h3>Calculadora científica</h3>

      <div className="calculator-display">
        <span className="calculator-display-mode">Ângulo: {state.angleMode === 'deg' ? 'graus' : 'radianos'}</span>
        <span className="calculator-display-value" data-testid="calculator-display">
          {state.display}
        </span>
      </div>

      <div className="calculator-grid">
        {FUNCTIONS.map(({ fn, label }) => (
          <button key={fn} type="button" onClick={() => setState(applyUnaryFunction(state, fn))}>
            {label}
          </button>
        ))}

        <button
          type="button"
          className={state.angleMode === 'rad' ? 'calculator-key-active' : undefined}
          onClick={() => setState(toggleAngleMode(state))}
        >
          {state.angleMode === 'deg' ? 'DEG' : 'RAD'}
        </button>
        <button type="button" onClick={() => setState(clearAll(state))}>
          C
        </button>
        <button type="button" onClick={() => setState(backspace(state))}>
          ⌫
        </button>
        <button type="button" onClick={() => setState(toggleSign(state))}>
          ±
        </button>
        <button type="button" className="calculator-key-operator" onClick={() => setState(setOperator(state, '^'))}>
          xʸ
        </button>

        {DIGIT_ROWS.map((row, rowIndex) => (
          <Fragment key={row.join('')}>
            {row.map((digit) => (
              <button key={digit} type="button" onClick={() => setState(inputDigit(state, digit))}>
                {digit}
              </button>
            ))}
            <button
              type="button"
              className="calculator-key-operator"
              onClick={() => setState(setOperator(state, OPERATORS[rowIndex]))}
            >
              {OPERATORS[rowIndex]}
            </button>
            {rowIndex === 0 && (
              <button type="button" className="calculator-key-equals" onClick={() => setState(calculateEquals(state))}>
                =
              </button>
            )}
          </Fragment>
        ))}

        <button type="button" onClick={() => setState(inputDigit(state, '0'))}>
          0
        </button>
        <button type="button" onClick={() => setState(inputDecimalPoint(state))}>
          .
        </button>
        <button type="button" onClick={() => setState(setOperator(state, OPERATORS[3]))} className="calculator-key-operator">
          +
        </button>
      </div>

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
