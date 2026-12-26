// Super Sete e Federal ficam de fora: a API da Caixa respondia erro 500 para
// a primeira, e a segunda sorteia bilhetes, não dezenas (ADR-101).
export const LOTTERIES = {
  megasena: { name: 'Mega-Sena', min: 1, max: 60, minPicks: 6, maxPicks: 20 },
  lotofacil: { name: 'Lotofácil', min: 1, max: 25, minPicks: 15, maxPicks: 20 },
  quina: { name: 'Quina', min: 1, max: 80, minPicks: 5, maxPicks: 15 },
  lotomania: { name: 'Lotomania', min: 0, max: 99, minPicks: 50, maxPicks: 50 },
  timemania: { name: 'Timemania', min: 1, max: 80, minPicks: 10, maxPicks: 10 },
  duplasena: { name: 'Dupla Sena', min: 1, max: 50, minPicks: 6, maxPicks: 15 },
  diadesorte: { name: 'Dia de Sorte', min: 1, max: 31, minPicks: 7, maxPicks: 15 },
  maismilionaria: { name: '+Milionária', min: 1, max: 50, minPicks: 6, maxPicks: 12 },
} as const;

export type LotteryId = keyof typeof LOTTERIES;

export interface PrizeTier {
  description: string;
  winners: number;
  prize: number;
}

export interface LotteryResult {
  contest: number;
  date: string;
  /** Um sorteio; dois na Dupla Sena. Cada um com as próprias faixas. */
  draws: { numbers: number[]; tiers: PrizeTier[] }[];
  clovers: number[];
  /** Time do Coração (Timemania) ou Mês da Sorte (Dia de Sorte). */
  extra: string | null;
  accumulated: boolean;
  nextDate: string | null;
  nextEstimate: number | null;
}

interface RawResult {
  numero: number;
  dataApuracao: string;
  listaDezenas: string[];
  listaDezenasSegundoSorteio: string[] | null;
  trevosSorteados: string[] | null;
  nomeTimeCoracaoMesSorte: string | null;
  acumulado: boolean;
  dataProximoConcurso: string | null;
  valorEstimadoProximoConcurso: number | null;
  listaRateioPremio: { descricaoFaixa: string; numeroDeGanhadores: number; valorPremio: number }[] | null;
}

export function parseLotteryResult(raw: RawResult): LotteryResult {
  if (!raw || !Number.isInteger(raw.numero) || !Array.isArray(raw.listaDezenas) || raw.listaDezenas.length === 0) {
    throw new Error('Unexpected lottery format');
  }
  const tiers = (raw.listaRateioPremio ?? []).map((tier) => ({
    description: tier.descricaoFaixa,
    winners: tier.numeroDeGanhadores,
    prize: tier.valorPremio,
  }));
  const second = raw.listaDezenasSegundoSorteio;
  // Na Dupla Sena, as faixas dos dois sorteios vêm numa lista só, em ordem.
  const half = second?.length ? tiers.length / 2 : tiers.length;
  const draws = [{ numbers: raw.listaDezenas.map(Number), tiers: tiers.slice(0, half) }];
  if (second?.length) draws.push({ numbers: second.map(Number), tiers: tiers.slice(half) });

  return {
    contest: raw.numero,
    date: raw.dataApuracao,
    draws,
    clovers: (raw.trevosSorteados ?? []).map(Number),
    // Vem cheio de caracteres nulos nas loterias sem time/mês, e com
    // espaços de alinhamento nas outras ("CEARA            /CE").
    extra: (raw.nomeTimeCoracaoMesSorte ?? '').replaceAll('\0', '').replace(/\s+/g, ' ').replace(' /', '/').trim() || null,
    accumulated: raw.acumulado,
    nextDate: raw.dataProximoConcurso || null,
    nextEstimate: raw.valorEstimadoProximoConcurso || null,
  };
}

export type BetError = 'count' | 'range' | 'duplicate';

export function parseBet(text: string, lottery: LotteryId): { numbers: number[] } | { error: BetError } {
  const { min, max, minPicks, maxPicks } = LOTTERIES[lottery];
  const numbers = (text.match(/\d+/g) ?? []).map(Number);
  if (numbers.some((number) => number < min || number > max)) return { error: 'range' };
  if (new Set(numbers).size !== numbers.length) return { error: 'duplicate' };
  if (numbers.length < minPicks || numbers.length > maxPicks) return { error: 'count' };
  return { numbers };
}

/** Faixa que paga pelo número de acertos. Na +Milionária o prêmio também
 * depende dos trevos, então nunca casa aqui. */
export function findTier(tiers: PrizeTier[], hits: number): PrizeTier | undefined {
  return tiers.find((tier) => tier.description === `${hits} acertos`);
}
