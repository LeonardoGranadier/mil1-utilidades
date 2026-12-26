import { BadGatewayException, BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { TtlCache } from '../../common/ttl-cache.js';
import { fetchExternalJson } from '../utilities/external-api.client.js';
import {
  type ChamberDeputy,
  type ChamberExpense,
  type ChamberRollCall,
  type ChamberVoting,
  type ChamberVotingDetail,
  isRollCall,
  sumExpenses,
  toDeputy,
  toRollCall,
} from './chamber.parser.js';
import type { Expenses, Politician, Vote } from './congress.types.js';
import {
  type SenateExpenses,
  type SenateList,
  type SenateVoting,
  toExpenseGroup,
  toSenateVote,
  toSenators,
} from './senate.parser.js';

const CHAMBER = 'https://dadosabertos.camara.leg.br/api/v2';
const SENATE = 'https://legis.senado.leg.br/dadosabertos';
const SENATE_ADMIN = 'https://adm.senado.gov.br/adm-dadosabertos/api/v1';
const PLENARY = 180;

const HOUR = 3_600_000;
const VOTES_SHOWN = 10;
/** Páginas de 100 votações olhadas atrás das que têm placar. */
const VOTING_PAGES = 4;
const FIRST_YEAR = 2019;

interface ChamberPage<T> {
  dados: T[];
  links: { rel: string; href: string }[];
}

/** Dados abertos da Câmara e do Senado (ADR-117). Passa pelo backend porque a
 * Câmara só às vezes manda o cabeçalho CORS, e os gastos do Senado, nunca. */
@Injectable()
export class CongressService {
  private readonly cache = new TtlCache();

  getDeputies(): Promise<Politician[]> {
    return this.cache.get('deputies', 6 * HOUR, async () => {
      const { dados } = await this.fetch<ChamberPage<ChamberDeputy>>(`${CHAMBER}/deputados?ordem=ASC&ordenarPor=nome&itens=1000`);
      return this.filled(dados.map(toDeputy));
    });
  }

  getSenators(): Promise<Politician[]> {
    return this.cache.get('senators', 6 * HOUR, async () =>
      this.filled(toSenators(await this.fetch<SenateList>(`${SENATE}/senador/lista/atual`))),
    );
  }

  async getDeputyExpenses(rawId: string, rawYear: string): Promise<Expenses> {
    const year = this.parseYear(rawYear);
    const { id } = await this.find(this.getDeputies(), rawId);
    return this.cache.get(`deputy-expenses:${id}:${year}`, 6 * HOUR, async () => {
      const page = (number: number) =>
        this.fetch<ChamberPage<ChamberExpense>>(
          `${CHAMBER}/deputados/${id}/despesas?ano=${year}&itens=100&ordem=ASC&ordenarPor=mes&pagina=${number}`,
        );
      const first = await page(1);
      const last = Number(/[?&]pagina=(\d+)/.exec(first.links.find(({ rel }) => rel === 'last')?.href ?? '')?.[1] ?? 1);
      // Um total com páginas faltando seria um número errado: se uma falha, falha tudo.
      const rest = await Promise.all(Array.from({ length: last - 1 }, (_, index) => page(index + 2)));
      return { year, quota: sumExpenses([first, ...rest].flatMap(({ dados }) => dados)), others: null };
    });
  }

  async getSenatorExpenses(rawId: string, rawYear: string): Promise<Expenses> {
    const year = this.parseYear(rawYear);
    const { id } = await this.find(this.getSenators(), rawId);
    return this.cache.get(`senator-expenses:${id}:${year}`, 6 * HOUR, async () => {
      const { data } = await this.fetch<SenateExpenses>(`${SENATE_ADMIN}/senadores/${id}/recursos-utilizados?ano=${year}`);
      const found = data?.find(({ ano }) => ano === year);
      return { year, quota: toExpenseGroup(found?.cotas), others: toExpenseGroup(found?.gastosNaoInclusos) };
    });
  }

  async getDeputyVotes(rawId: string): Promise<Vote[]> {
    const { id } = await this.find(this.getDeputies(), rawId);
    return (await this.getRollCalls()).map(({ votes, ...voting }) => ({ ...voting, vote: votes.get(id) ?? null }));
  }

  async getSenatorVotes(rawId: string): Promise<Vote[]> {
    const { id } = await this.find(this.getSenators(), rawId);
    return this.cache.get(`senator-votes:${id}`, HOUR, async () => {
      const day = (time: number) => new Date(time).toISOString().slice(0, 10);
      // Seis meses, para o recesso não deixar a lista vazia.
      const range = `dataInicio=${day(Date.now() - 182 * 24 * HOUR)}&dataFim=${day(Date.now())}`;
      const votings = await this.fetch<SenateVoting[]>(`${SENATE}/votacao?codigoParlamentar=${id}&${range}`);
      return votings
        .sort((a, b) => b.dataSessao.localeCompare(a.dataSessao) || (b.sequencialVotacao ?? 0) - (a.sequencialVotacao ?? 0))
        .slice(0, VOTES_SHOWN)
        .map((voting) => toSenateVote(voting, id));
    });
  }

  /** As últimas votações com placar do Plenário, iguais para todos os deputados. */
  private getRollCalls(): Promise<ChamberRollCall[]> {
    return this.cache.get('chamber-votes', HOUR, async () => {
      const pages = await Promise.all(
        Array.from({ length: VOTING_PAGES }, (_, index) =>
          this.fetch<ChamberPage<ChamberVoting>>(
            `${CHAMBER}/votacoes?idOrgao=${PLENARY}&itens=100&pagina=${index + 1}&ordem=DESC&ordenarPor=dataHoraRegistro`,
          ),
        ),
      );
      const recent = pages.flatMap(({ dados }) => dados).filter(isRollCall).slice(0, VOTES_SHOWN);
      return Promise.all(
        recent.map(async ({ id }) => {
          const url = `${CHAMBER}/votacoes/${encodeURIComponent(id)}`;
          const [detail, votes] = await Promise.all([
            this.fetch<{ dados: ChamberVotingDetail }>(url),
            this.fetch<{ dados: { tipoVoto: string; deputado_: { id: number } }[] }>(`${url}/votos`),
          ]);
          return toRollCall(detail.dados, votes.dados);
        }),
      );
    });
  }

  private fetch<T>(url: string): Promise<T> {
    return fetchExternalJson<T>(url, 'Dados não encontrados.', { Accept: 'application/json' });
  }

  /** Lista vazia é defeito da fonte, e não pode ficar guardada. */
  private filled(list: Politician[]): Politician[] {
    if (list.length === 0) throw new BadGatewayException('Serviço externo indisponível no momento. Tente novamente em instantes.');
    return list;
  }

  /** Só consulta quem está na lista oficial. */
  private async find(list: Promise<Politician[]>, rawId: string): Promise<Politician> {
    const found = (await list).find(({ id }) => String(id) === rawId);
    if (!found) throw new NotFoundException('Parlamentar não encontrado entre os que estão em exercício.');
    return found;
  }

  private parseYear(raw: string): number {
    const year = Number(raw);
    if (!/^\d{4}$/.test(raw) || year < FIRST_YEAR || year > new Date().getFullYear()) throw new BadRequestException('Ano inválido.');
    return year;
  }
}
