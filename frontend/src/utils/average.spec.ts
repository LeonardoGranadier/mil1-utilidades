import { arithmeticMean, parseNumberList, parseWeightedList, weightedMean } from './average';

describe('arithmeticMean', () => {
  it('computes the simple average', () => {
    expect(arithmeticMean([2, 4, 6])).toEqual({ ok: true, average: 4 });
  });

  it('returns an error for an empty list', () => {
    expect(arithmeticMean([])).toEqual({ ok: false, error: 'Informe pelo menos 1 número.' });
  });
});

describe('weightedMean', () => {
  it('computes the weighted average', () => {
    // nota 8 com peso 2, nota 5 com peso 1 => (16+5)/3 = 7
    const result = weightedMean([{ value: 8, weight: 2 }, { value: 5, weight: 1 }]);
    expect(result).toEqual({ ok: true, average: 7 });
  });

  it('returns an error when total weight is zero', () => {
    const result = weightedMean([{ value: 8, weight: 0 }, { value: 5, weight: 0 }]);
    expect(result.ok).toBe(false);
  });

  it('returns an error for an empty list', () => {
    expect(weightedMean([]).ok).toBe(false);
  });
});

// ADR-080: vírgula decimal sem confundir com o separador da lista.
describe('parseNumberList', () => {
  it('splits on comma and space when there are no decimal commas', () => {
    expect(parseNumberList('8, 9, 10, 7')).toEqual([8, 9, 10, 7]);
    expect(parseNumberList('8,9,10')).toEqual([8, 9, 10]);
    expect(parseNumberList('7.5 8 9')).toEqual([7.5, 8, 9]);
  });

  it('uses semicolon or line break as separator, leaving the comma as decimal', () => {
    expect(parseNumberList('7,5; 8; 9,25')).toEqual([7.5, 8, 9.25]);
    expect(parseNumberList('7,5\n8,5')).toEqual([7.5, 8.5]);
  });

  it('reads space-separated numbers with decimal comma', () => {
    expect(parseNumberList('7,5 8,5 9')).toEqual([7.5, 8.5, 9]);
  });

  it('turns invalid items into NaN', () => {
    expect(parseNumberList('8; abc').some(Number.isNaN)).toBe(true);
  });
});

describe('parseWeightedList', () => {
  it('reads "valor,peso" and "valor;peso" with decimal comma', () => {
    expect(parseWeightedList('8,2\n7,5;3')).toEqual([
      { value: 8, weight: 2 },
      { value: 7.5, weight: 3 },
    ]);
  });

  it('rejects a line that is not exactly one pair', () => {
    const [pair] = parseWeightedList('7,5,2');
    expect(Number.isNaN(pair.value)).toBe(true);
  });
});
