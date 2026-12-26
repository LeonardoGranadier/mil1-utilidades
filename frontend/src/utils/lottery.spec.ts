import { findTier, parseBet, parseLotteryResult } from './lottery';

const raw = {
  numero: 3099,
  dataApuracao: '15/12/2026',
  listaDezenas: ['28', '30', '33', '43', '51', '57'],
  listaDezenasSegundoSorteio: null,
  trevosSorteados: null,
  nomeTimeCoracaoMesSorte: '\0\0\0\0',
  acumulado: false,
  dataProximoConcurso: '01/01/2027',
  valorEstimadoProximoConcurso: 1000000000,
  listaRateioPremio: [
    { descricaoFaixa: '6 acertos', numeroDeGanhadores: 1, valorPremio: 15317036.35 },
    { descricaoFaixa: '5 acertos', numeroDeGanhadores: 18, valorPremio: 58231.21 },
  ],
};

describe('parseLotteryResult', () => {
  it('reads the numbers and drops the null-character filler', () => {
    const result = parseLotteryResult(raw);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0].numbers).toEqual([28, 30, 33, 43, 51, 57]);
    expect(result.extra).toBeNull();
    expect(result.nextEstimate).toBe(1000000000);
  });

  it('cleans the padded team name', () => {
    expect(parseLotteryResult({ ...raw, nomeTimeCoracaoMesSorte: 'CEARA            /CE' }).extra).toBe('CEARA/CE');
  });

  it('gives each Dupla Sena draw its own prize tiers', () => {
    const result = parseLotteryResult({
      ...raw,
      listaDezenasSegundoSorteio: ['18', '21', '25', '28', '39', '44'],
      listaRateioPremio: [...raw.listaRateioPremio, { descricaoFaixa: '6 acertos', numeroDeGanhadores: 0, valorPremio: 0 }, { descricaoFaixa: '5 acertos', numeroDeGanhadores: 7, valorPremio: 10 }],
    });
    expect(result.draws[1].numbers[0]).toBe(18);
    expect(result.draws[0].tiers.map((tier) => tier.winners)).toEqual([1, 18]);
    expect(result.draws[1].tiers.map((tier) => tier.winners)).toEqual([0, 7]);
  });

  it('treats an empty next date and a zero estimate as unknown', () => {
    const result = parseLotteryResult({ ...raw, dataProximoConcurso: '', valorEstimadoProximoConcurso: 0 });
    expect(result.nextDate).toBeNull();
    expect(result.nextEstimate).toBeNull();
  });

  it('rejects an unexpected response', () => {
    expect(() => parseLotteryResult({ ...raw, listaDezenas: [] })).toThrow();
  });
});

describe('parseBet', () => {
  it('accepts spaces, commas and dashes', () => {
    expect(parseBet('05, 12-23 34 45 60', 'megasena')).toEqual({ numbers: [5, 12, 23, 34, 45, 60] });
  });

  it.each([
    ['1 2 3', 'count'],
    ['1 2 3 4 5 61', 'range'],
    ['0 2 3 4 5 6', 'range'],
    ['1 1 2 3 4 5', 'duplicate'],
    ['', 'count'],
  ])('rejects "%s" as %s', (text, error) => {
    expect(parseBet(text, 'megasena')).toEqual({ error });
  });

  it('accepts 00 on Lotomania', () => {
    const numbers = Array.from({ length: 50 }, (_, index) => index);
    expect(parseBet(numbers.map((n) => String(n).padStart(2, '0')).join(' '), 'lotomania')).toEqual({ numbers });
  });
});

it('finds the tier only for the exact number of matches', () => {
  const tiers = [{ description: '20 acertos', winners: 0, prize: 0 }, { description: '0 acertos', winners: 1, prize: 5 }];
  expect(findTier(tiers, 0)?.prize).toBe(5);
  expect(findTier(tiers, 2)).toBeUndefined();
});
