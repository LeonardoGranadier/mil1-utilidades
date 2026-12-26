// Fontes públicas consultadas direto pelo navegador, sem passar pelo nosso
// backend (ADR-101 a ADR-103). Todas liberam CORS para qualquer origem. A Caixa
// recusa (403) o servidor do Railway, então aqui não é só economia.
import { COUNTRY_INDICATORS, parseCountryFigures, type CountryFigures } from '../utils/countryFigures';
import { FIRST_MONTH, parseIndexSeries, type IndexId, type MonthlyRate } from '../utils/inflation';
import { parseLotteryResult, type LotteryId, type LotteryResult } from '../utils/lottery';
import { parseCities, parseStateFigures, type AggregateResponse, type City, type StateFigures } from '../utils/stateData';
import { countInRange, sha1Hex } from '../utils/leakedPassword';

const TIMEOUT_MS = 15_000;

async function fetchPublic(url: string, headers?: Record<string, string>): Promise<Response> {
  const response = await fetch(url, {
    headers,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

// Séries mensais do SGS (Banco Central).
const BCB_SERIES: Record<IndexId, number> = { ipca: 433, igpm: 189 };

export async function getIndexSeries(index: IndexId): Promise<MonthlyRate[]> {
  // As datas são obrigatórias na prática: sem elas, a API respondia 304 sem
  // corpo até para quem nunca tinha pedido a série (visto em 2026-12-26).
  const [year, month] = FIRST_MONTH.split('-');
  const today = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const response = await fetchPublic(
    `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${BCB_SERIES[index]}/dados?formato=json&dataInicial=01/${month}/${year}&dataFinal=${today}`,
  );
  return parseIndexSeries(await response.json());
}

/** Sem `contest`, traz o último concurso. */
export async function getLotteryResult(lottery: LotteryId, contest?: number): Promise<LotteryResult> {
  const path = contest === undefined ? lottery : `${lottery}/${contest}`;
  const response = await fetchPublic(`https://servicebus2.caixa.gov.br/portaldeloterias/api/${path}`);
  return parseLotteryResult(await response.json());
}

/** Quantas vezes a senha aparece em vazamentos. Só os 5 primeiros
 * caracteres do SHA-1 saem do aparelho; a comparação do resto é local.
 * `Add-Padding` iguala o tamanho das respostas, para que nem ele dê pista. */
export async function getPasswordLeakCount(password: string): Promise<number> {
  const hash = await sha1Hex(password);
  const response = await fetchPublic(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { 'Add-Padding': 'true' });
  return countInRange(await response.text(), hash.slice(5));
}

const IBGE_AGGREGATES = 'https://servicodados.ibge.gov.br/api/v3/agregados';

/** Último período de uma variável do IBGE. `places` é a sintaxe da API:
 * `N3[all]` são os estados, `N6[N3[35]]` os municípios de São Paulo. */
async function getAggregate(table: number, variable: number, places: string): Promise<AggregateResponse> {
  const response = await fetchPublic(`${IBGE_AGGREGATES}/${table}/periodos/-1/variaveis/${variable}?localidades=${places}`);
  return response.json();
}

/** População estimada, área e PIB de cada estado, pelo código do IBGE. */
export async function getStateFigures(): Promise<Map<number, StateFigures>> {
  const [population, area, gdp] = await Promise.all([
    getAggregate(6579, 9324, 'N3[all]'),
    getAggregate(4714, 6318, 'N3[all]'),
    getAggregate(5938, 37, 'N3[all]'),
  ]);
  return parseStateFigures(population, area, gdp);
}

export async function getStateCities(stateId: number): Promise<City[]> {
  return parseCities(await getAggregate(6579, 9324, `N6[N3[${stateId}]]`));
}

/** Últimos números de um país no Banco Mundial. Não vêm do IBGE porque a
 * API dele devolvia vazio para 14 países, como Argentina e Austrália. */
export async function getCountryFigures(code: string): Promise<CountryFigures> {
  const indicators = Object.values(COUNTRY_INDICATORS).join(';');
  const response = await fetchPublic(
    `https://api.worldbank.org/v2/country/${code}/indicator/${indicators}?source=2&format=json&mrnev=1&per_page=50`,
  );
  return parseCountryFigures(await response.json());
}
