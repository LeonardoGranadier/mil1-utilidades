import type { ExpenseGroup, Politician, Vote } from './congress.types.js';

export interface SenateList {
  ListaParlamentarEmExercicio: {
    Parlamentares: {
      Parlamentar: {
        IdentificacaoParlamentar: {
          CodigoParlamentar: string;
          NomeParlamentar: string;
          SiglaPartidoParlamentar?: string;
          UfParlamentar?: string;
        };
        Mandato?: { UfParlamentar?: string };
      }[];
    };
  };
}

interface SenateExpenseGroup {
  despesas: { recurso: string; valor: number }[] | null;
  totalValor: number | null;
}

export interface SenateExpenses {
  data: { ano: number; cotas: SenateExpenseGroup | null; gastosNaoInclusos: SenateExpenseGroup | null }[] | null;
}

export interface SenateVoting {
  codigoSessaoVotacao: number;
  dataSessao: string;
  sequencialVotacao: number | null;
  identificacao: string | null;
  ementa: string | null;
  descricaoVotacao: string | null;
  resultadoVotacao: string | null;
  votacaoSecreta: string | null;
  votos: { codigoParlamentar: number; siglaVotoParlamentar: string | null; descricaoVotoParlamentar: string | null }[] | null;
}

export function toSenators(list: SenateList): Politician[] {
  return list.ListaParlamentarEmExercicio.Parlamentares.Parlamentar.map(({ IdentificacaoParlamentar: who, Mandato }) => ({
    id: Number(who.CodigoParlamentar),
    name: who.NomeParlamentar,
    party: who.SiglaPartidoParlamentar ?? '',
    state: who.UfParlamentar ?? Mandato?.UfParlamentar ?? '',
    photo: `https://legis.senado.leg.br/senadores/fotos-oficiais/${who.CodigoParlamentar}`,
    page: `https://www25.senado.leg.br/web/senadores/senador/-/perfil/${who.CodigoParlamentar}`,
  }));
}

export function toExpenseGroup(group: SenateExpenseGroup | null | undefined): ExpenseGroup {
  return {
    total: group?.totalValor ?? 0,
    items: (group?.despesas ?? [])
      .filter(({ valor }) => valor)
      .map(({ recurso, valor }) => ({ name: recurso, value: valor }))
      .sort((a, b) => b.value - a.value),
  };
}

// O Senado detalha o tipo de licença; saúde é assunto da pessoa.
const VOTES: Record<string, string> = {
  LS: 'Licença',
  LP: 'Licença',
  MIS: 'Em missão oficial',
  NCom: 'Não compareceu',
  Votou: 'Votou, em votação secreta',
};
const RESULTS: Record<string, string> = { A: 'Aprovado', R: 'Rejeitado' };

export function toSenateVote(voting: SenateVoting, id: number): Vote {
  const own = voting.votos?.find(({ codigoParlamentar }) => codigoParlamentar === id);
  const code = own?.siglaVotoParlamentar ?? '';
  const name = VOTES[code] ?? (own?.descricaoVotoParlamentar || code);
  return {
    id: String(voting.codigoSessaoVotacao),
    date: voting.dataSessao.slice(0, 10),
    bill: voting.identificacao ?? '',
    summary: voting.ementa?.trim() ?? '',
    question: voting.descricaoVotacao?.trim() ?? '',
    result: RESULTS[voting.resultadoVotacao ?? ''] ?? '',
    vote: name.startsWith('Presidente') ? 'Presidiu a sessão' : name || null,
  };
}
