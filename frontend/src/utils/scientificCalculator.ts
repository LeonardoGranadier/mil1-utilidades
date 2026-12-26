export type AngleMode = 'deg' | 'rad';
export type BinaryOperator = '+' | '-' | '×' | '÷' | '^';
export type UnaryFunction = 'sin' | 'cos' | 'tan' | 'sqrt' | 'square' | 'log' | 'ln' | 'inverse' | 'pi' | 'e';

export interface CalculatorState {
  display: string;
  storedValue: number | null;
  pendingOperator: BinaryOperator | null;
  /** Verdadeiro logo após um número/resultado "fechado" (operador, =, função,
   * limpar) — o próximo dígito começa um número novo em vez de continuar o
   * `display` atual. Mesmo mecanismo de qualquer calculadora física. */
  overwrite: boolean;
  /** Verdadeiro quando o visor já é o segundo número da conta, mesmo com
   * `overwrite` ligado: "1 + √9" deixa 3 no visor, pronto para somar. */
  operandReady?: boolean;
  angleMode: AngleMode;
}

/** O que o visor guarda numa conta impossível; a tela traduz. */
export const CALCULATOR_ERROR = 'Erro';

export const initialCalculatorState: CalculatorState = {
  display: '0',
  storedValue: null,
  pendingOperator: null,
  overwrite: true,
  angleMode: 'deg',
};

/** Arredonda pra evitar artefatos de ponto flutuante (`0.1 + 0.2`) sem
 * truncar resultados legítimos de muitas casas — mesmo cuidado de
 * qualquer calculadora real. `Infinity`/`NaN` (divisão por zero, raiz de
 * negativo, log de não-positivo) viram "Erro" em vez de vazar o valor
 * interno do JavaScript. */
function formatDisplayNumber(value: number): string {
  if (!Number.isFinite(value)) return CALCULATOR_ERROR;
  const rounded = Number(value.toPrecision(12));
  return rounded.toString();
}

/** Seno, cosseno e somas que deveriam dar zero sobram como 1e-16 por causa
 * do ponto flutuante. */
function snapToZero(value: number, scale = 1): number {
  return Math.abs(value) < scale * 1e-12 ? 0 : value;
}

function applyBinaryOperator(a: number, b: number, operator: BinaryOperator): number {
  switch (operator) {
    case '+':
      return snapToZero(a + b, Math.abs(a));
    case '-':
      return snapToZero(a - b, Math.abs(a));
    case '×':
      return a * b;
    case '÷':
      return a / b;
    case '^':
      return Math.pow(a, b);
  }
}

export function inputDigit(state: CalculatorState, digit: string): CalculatorState {
  if (state.overwrite) return { ...state, display: digit, overwrite: false, operandReady: false };
  if (state.display === '0') return { ...state, display: digit };
  if (state.display.replace('-', '').replace('.', '').length >= 14) return state;
  return { ...state, display: state.display + digit };
}

export function inputDecimalPoint(state: CalculatorState): CalculatorState {
  if (state.overwrite) return { ...state, display: '0.', overwrite: false, operandReady: false };
  if (state.display.includes('.')) return state;
  return { ...state, display: state.display + '.' };
}

export function backspace(state: CalculatorState): CalculatorState {
  if (state.overwrite) return state;
  const withoutLastChar = state.display.slice(0, -1);
  if (withoutLastChar === '' || withoutLastChar === '-') return { ...state, display: '0', overwrite: true };
  return { ...state, display: withoutLastChar };
}

export function toggleSign(state: CalculatorState): CalculatorState {
  if (state.display === '0' || state.display === CALCULATOR_ERROR) return state;
  return { ...state, display: state.display.startsWith('-') ? state.display.slice(1) : `-${state.display}`, operandReady: true };
}

export function clearAll(state: CalculatorState): CalculatorState {
  return { ...initialCalculatorState, angleMode: state.angleMode };
}

export function toggleAngleMode(state: CalculatorState): CalculatorState {
  return { ...state, angleMode: state.angleMode === 'deg' ? 'rad' : 'deg' };
}

/** Escolhe o operador — se já houver uma conta pendente (encadeamento,
 * ex.: "2 + 3 ×"), resolve ela primeiro antes de guardar o novo operador,
 * igual ao comportamento de encadeamento de qualquer calculadora física. */
export function setOperator(state: CalculatorState, operator: BinaryOperator): CalculatorState {
  const current = Number(state.display);
  if (state.pendingOperator !== null && (!state.overwrite || state.operandReady)) {
    const result = applyBinaryOperator(state.storedValue ?? 0, current, state.pendingOperator);
    return { ...state, display: formatDisplayNumber(result), storedValue: result, pendingOperator: operator, overwrite: true, operandReady: false };
  }
  return { ...state, storedValue: current, pendingOperator: operator, overwrite: true, operandReady: false };
}

export function calculateEquals(state: CalculatorState): CalculatorState {
  if (state.pendingOperator === null || state.storedValue === null) return state;
  const current = Number(state.display);
  const result = applyBinaryOperator(state.storedValue, current, state.pendingOperator);
  return { ...state, display: formatDisplayNumber(result), storedValue: null, pendingOperator: null, overwrite: true, operandReady: false };
}

/** Funções unárias (incluindo as duas constantes, `pi`/`e`, que ignoram o
 * valor atual do display) aplicam na hora, sem esperar um operador — mesmo
 * comportamento das teclas de função de uma calculadora científica real. */
export function applyUnaryFunction(state: CalculatorState, fn: UnaryFunction): CalculatorState {
  const current = Number(state.display);
  const toRadians = (deg: number) => (state.angleMode === 'deg' ? (deg * Math.PI) / 180 : deg);

  let result: number;
  switch (fn) {
    case 'sin':
      result = snapToZero(Math.sin(toRadians(current)));
      break;
    case 'cos':
      result = snapToZero(Math.cos(toRadians(current)));
      break;
    case 'tan':
      // Onde o cosseno é zero (90°, 270°…) a tangente não existe.
      result = snapToZero(Math.cos(toRadians(current))) === 0 ? NaN : snapToZero(Math.tan(toRadians(current)));
      break;
    case 'sqrt':
      result = Math.sqrt(current);
      break;
    case 'square':
      result = current * current;
      break;
    case 'log':
      result = Math.log10(current);
      break;
    case 'ln':
      result = Math.log(current);
      break;
    case 'inverse':
      result = 1 / current;
      break;
    case 'pi':
      result = Math.PI;
      break;
    case 'e':
      result = Math.E;
      break;
  }
  return { ...state, display: formatDisplayNumber(result), overwrite: true, operandReady: true };
}
