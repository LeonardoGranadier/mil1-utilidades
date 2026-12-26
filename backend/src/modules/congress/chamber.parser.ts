import type { ExpenseGroup, Politician, Vote } from './congress.types.js';

export interface ChamberDeputy {
  id: number;
  nome: string;
  siglaPartido: string | null;
  siglaUf: string;
}

export interface ChamberExpense {
  tipoDespesa: string;
  valorDocumento: number | null;
  valorLiquido: number | null;
}

export interface ChamberVoting {
  id: string;
  data: string;
  descricao: string | null;
}

export interface ChamberVotingDetail extends ChamberVoting {
  descUltimaAberturaVotacao: string | null;
  proposicoesAfetadas: { siglaTipo: string; numero: number; ano: number; ementa: string | null }[] | null;
}

/** Uma votação e o voto de cada deputado, pelo id. */
export interface ChamberRollCall extends Omit<Vote, 'vote'> {
  votes: Map<number, string>;
}

export function toDeputy(row: ChamberDeputy): Politician {
  return {
    id: row.id,
    name: row.nome,
    party: row.siglaPartido ?? '',
    state: row.siglaUf,
    photo: `https://www.camara.leg.br/internet/deputado/bandep/${row.id}.jpg`,
    page: `https://www.camara.leg.br/deputados/${row.id}`,
  };
}

/** Quanto de uma nota foi pago. O `valorLiquido` da Câmara tem o tamanho certo,
 * mas vem negativo na maioria das notas; o sinal bom é o do documento, que só é
 * negativo em estorno. Conferido em 2026-12-26 com o total do site da Câmara,
 * que batia ao centavo (ADR-117). */
export function paidValue({ valorDocumento, valorLiquido }: ChamberExpense): number {
  const size = Math.abs(valorLiquido ?? 0);
  return (valorDocumento ?? 0) < 0 ? -size : size;
}

/** "PASSAGEM AÉREA - SIGEPA" e "PASSAGEM AÉREA - RPA" → "Passagem aérea". */
export function expenseName(raw: string): string {
  const name = raw
    .replace(/^(PASSAGEM AÉREA) - .*$/i, '$1')
    .replace(/\s+,\s*/g, ', ')
    .replace(/\.\s*$/, '')
    .trim()
    .toLowerCase()
    .replace('distrito federal', 'Distrito Federal');
  return name.charAt(0).toUpperCase() + name.slice(1);
}

const cents = (value: number) => Math.round(value * 100) / 100;

/** Soma por tipo, do maior para o menor. */
export function sumExpenses(rows: ChamberExpense[]): ExpenseGroup {
  const byName = new Map<string, number>();
  let total = 0;
  for (const row of rows) {
    const value = paidValue(row);
    const name = expenseName(row.tipoDespesa);
    total += value;
    byName.set(name, (byName.get(name) ?? 0) + value);
  }
  return {
    total: cents(total),
    items: [...byName]
      .map(([name, value]) => ({ name, value: cents(value) }))
      .filter(({ value }) => value !== 0)
      .sort((a, b) => b.value - a.value),
  };
}

/** Só estas têm o voto de cada um: nas simbólicas, a descrição não traz placar. */
export const isRollCall = ({ descricao }: ChamberVoting) => /\bSim:\s*\d+/.test(descricao ?? '');

export function toRollCall(
  detail: ChamberVotingDetail,
  votes: { tipoVoto: string; deputado_: { id: number } }[],
): ChamberRollCall {
  const bill = detail.proposicoesAfetadas?.[0];
  return {
    id: detail.id,
    date: detail.data,
    bill: bill ? `${bill.siglaTipo} ${bill.numero}/${bill.ano}` : '',
    summary: bill?.ementa?.trim() ?? '',
    question: detail.descUltimaAberturaVotacao?.trim() ?? '',
    result: detail.descricao?.trim() ?? '',
    votes: new Map(votes.map(({ tipoVoto, deputado_ }) => [deputado_.id, voteName(tipoVoto)])),
  };
}

// Regimento da Câmara, art. 17: quem preside a sessão, em regra, não vota.
const voteName = (raw: string) => (raw === 'Artigo 17' ? 'Presidiu a sessão' : raw);
