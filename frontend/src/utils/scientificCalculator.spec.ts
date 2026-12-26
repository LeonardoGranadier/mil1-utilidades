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
  type UnaryFunction,
} from './scientificCalculator';

describe('scientificCalculator', () => {
  describe('inputDigit', () => {
    it('starts a new number after overwrite (initial state)', () => {
      const state = inputDigit(initialCalculatorState, '7');
      expect(state.display).toBe('7');
      expect(state.overwrite).toBe(false);
    });

    it('appends digits to build a multi-digit number', () => {
      let state = inputDigit(initialCalculatorState, '1');
      state = inputDigit(state, '2');
      state = inputDigit(state, '3');
      expect(state.display).toBe('123');
    });
  });

  describe('inputDecimalPoint', () => {
    it('adds a leading "0." when starting a new number', () => {
      const state = inputDecimalPoint(initialCalculatorState);
      expect(state.display).toBe('0.');
    });

    it('does not add a second decimal point', () => {
      let state = inputDigit(initialCalculatorState, '1');
      state = inputDecimalPoint(state);
      state = inputDecimalPoint(state);
      expect(state.display).toBe('1.');
    });
  });

  describe('backspace', () => {
    it('removes the last character', () => {
      let state = inputDigit(initialCalculatorState, '1');
      state = inputDigit(state, '2');
      state = backspace(state);
      expect(state.display).toBe('1');
    });

    it('resets to "0" when erasing the last digit', () => {
      let state = inputDigit(initialCalculatorState, '5');
      state = backspace(state);
      expect(state.display).toBe('0');
      expect(state.overwrite).toBe(true);
    });
  });

  describe('toggleSign', () => {
    it('negates a positive number', () => {
      const state = toggleSign(inputDigit(initialCalculatorState, '5'));
      expect(state.display).toBe('-5');
    });

    it('does nothing to zero', () => {
      expect(toggleSign(initialCalculatorState).display).toBe('0');
    });
  });

  describe('setOperator + calculateEquals (binary arithmetic)', () => {
    it('adds two numbers', () => {
      let state = inputDigit(initialCalculatorState, '2');
      state = setOperator(state, '+');
      state = inputDigit(state, '3');
      state = calculateEquals(state);
      expect(state.display).toBe('5');
    });

    it('chains operators, resolving the pending one first (2 + 3 × 4 = 20)', () => {
      let state = inputDigit(initialCalculatorState, '2');
      state = setOperator(state, '+');
      state = inputDigit(state, '3');
      state = setOperator(state, '×');
      state = inputDigit(state, '4');
      state = calculateEquals(state);
      expect(state.display).toBe('20');
    });

    it('shows "Erro" for division by zero instead of Infinity', () => {
      let state = inputDigit(initialCalculatorState, '5');
      state = setOperator(state, '÷');
      state = inputDigit(state, '0');
      state = calculateEquals(state);
      expect(state.display).toBe('Erro');
    });

    it('supports exponentiation', () => {
      let state = inputDigit(initialCalculatorState, '2');
      state = setOperator(state, '^');
      state = inputDigit(state, '10');
      state = calculateEquals(state);
      expect(state.display).toBe('1024');
    });
  });

  describe('applyUnaryFunction', () => {
    it('computes the square root', () => {
      const state = applyUnaryFunction(inputDigit(initialCalculatorState, '9'), 'sqrt');
      expect(state.display).toBe('3');
    });

    it('computes sin in degree mode (sin(90) = 1)', () => {
      const state = applyUnaryFunction(inputDigit(initialCalculatorState, '90'), 'sin');
      expect(state.display).toBe('1');
    });

    it('respects radian mode after toggling', () => {
      const withRad = toggleAngleMode(initialCalculatorState);
      const state = applyUnaryFunction(inputDigit(withRad, '0'), 'cos');
      expect(state.display).toBe('1');
    });

    it('shows "Erro" for the square root of a negative number', () => {
      const state = applyUnaryFunction(toggleSign(inputDigit(initialCalculatorState, '4')), 'sqrt');
      expect(state.display).toBe('Erro');
    });

    it('inserts the pi constant regardless of the current display', () => {
      const state = applyUnaryFunction(inputDigit(initialCalculatorState, '5'), 'pi');
      expect(state.display).toBe('3.14159265359');
    });
  });

  describe('clearAll', () => {
    it('resets everything but keeps the angle mode', () => {
      let state = toggleAngleMode(initialCalculatorState);
      state = inputDigit(state, '9');
      state = setOperator(state, '+');
      state = clearAll(state);
      expect(state.display).toBe('0');
      expect(state.pendingOperator).toBeNull();
      expect(state.angleMode).toBe('rad');
    });
  });
});

describe('sequences found wrong (ADR-121)', () => {
  const press = (keys: string) => {
    let state = initialCalculatorState;
    for (const key of keys.split(' ')) {
      if (/^\d$/.test(key)) state = inputDigit(state, key);
      else if (key === '.') state = inputDecimalPoint(state);
      else if (key === '=') state = calculateEquals(state);
      else if (key === '±') state = toggleSign(state);
      else if (['+', '-', '×', '÷', '^'].includes(key)) state = setOperator(state, key as BinaryOperator);
      else state = applyUnaryFunction(state, key as UnaryFunction);
    }
    return state.display;
  };

  it.each([
    ['1 + 9 sqrt + 1 =', '5'],
    ['1 + 9 sqrt =', '4'],
    ['5 + × 2 =', '10'],
    ['1 8 0 sin', '0'],
    ['9 0 cos', '0'],
    ['9 0 tan', 'Erro'],
    ['4 5 tan', '1'],
    ['. 1 + . 2 - . 3 =', '0'],
    ['1 ÷ 0 = ±', 'Erro'],
    ['5 ± + 3 =', '-2'],
    ['5 + 3 ± =', '2'],
  ])('%s gives %s', (keys, display) => {
    expect(press(keys)).toBe(display);
  });
});
