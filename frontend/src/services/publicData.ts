// Fontes públicas consultadas direto pelo navegador, sem passar pelo nosso
// backend (ADR-101 a ADR-115). Todas liberam CORS para qualquer origem. A Caixa
// recusa (403) o servidor do Railway, então aqui não é só economia.
import { COUNTRY_INDICATORS, parseCountryFigures, type CountryFigures } from '../utils/countryFigures';
import { parseEarthquakes, type Earthquake } from '../utils/earthquakes';
import { INDICATOR_IDS, parseIndicators, parseOutline, type CityIndicators, type CityOutline } from '../utils/cityProfile';
import { FORECAST_QUERY, parseForecast, type Forecast } from '../utils/weather';
import { focusUrl, parseFocus, parseLatest, RATE_SERIES, seriesUrl, type FocusForecast, type RateId, type Rates } from '../utils/rates';
import { parseNameFigures, type NameFigures } from '../utils/namePopularity';
import { parseOnThisDay, type DayEvent, type DayEventType } from '../utils/onThisDay';
import { AIR_QUERY, parseAirQuality, type AirQuality } from '../utils/airQuality';
import { parseBanks, type Bank } from '../utils/banks';
import { PRODUCT_FIELDS, parseProduct, type Product } from '../utils/nutrition';
import { parseRateHistory, type RatePoint } from '../utils/rateHistory';
import { parseNearby, type NearbyArticle } from '../utils/nearby';
import { nextOrbitTimestamps, parsePosition, type StationPosition } from '../utils/spaceStation';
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
export function getStateFigures(): Promise<Map<number, StateFigures>> {
  return getPlaceFigures('N3[all]');
}

/** Os mesmos números para qualquer recorte do IBGE: `N3[35]` é um estado,
 * `N6[3550308]` é uma cidade. */
export async function getPlaceFigures(places: string): Promise<Map<number, StateFigures>> {
  const [population, area, gdp] = await Promise.all([
    getAggregate(6579, 9324, places),
    getAggregate(4714, 6318, places),
    getAggregate(5938, 37, places),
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

export type EarthquakeFeed = '2.5_day' | '4.5_week';

export async function getEarthquakes(feed: EarthquakeFeed): Promise<Earthquake[]> {
  const response = await fetchPublic(`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/${feed}.geojson`);
  return parseEarthquakes(await response.json());
}

const ISS_API = 'https://api.wheretheiss.at/v1';

export async function getStationPosition(): Promise<StationPosition> {
  return parsePosition(await (await fetchPublic(`${ISS_API}/satellites/25544`)).json());
}

/** A próxima volta completa da estação, em ordem. */
export async function getStationTrack(): Promise<StationPosition[]> {
  const groups = await Promise.all(
    nextOrbitTimestamps(Date.now() / 1000).map(async (timestamps) => {
      const response = await fetchPublic(`${ISS_API}/satellites/25544/positions?timestamps=${timestamps.join(',')}`);
      return ((await response.json()) as Parameters<typeof parsePosition>[0][]).map(parsePosition);
    }),
  );
  return groups.flat();
}

/** País embaixo de um ponto (ISO de duas letras), ou `null` no mar. */
export async function getCountryAt(latitude: number, longitude: number): Promise<string | null> {
  const response = await fetchPublic(`${ISS_API}/coordinates/${latitude.toFixed(3)},${longitude.toFixed(3)}`);
  const { country_code: code } = (await response.json()) as { country_code?: string };
  return code && /^[A-Z]{2}$/.test(code) ? code : null;
}

/** Artigos da Wikipédia num raio de 10 km, o máximo da API. O ponto vai
 * arredondado para cerca de 100 m: a Wikipédia não precisa do endereço exato,
 * e a distância é calculada aqui. */
export async function getNearbyArticles(language: 'pt' | 'en', latitude: number, longitude: number): Promise<NearbyArticle[]> {
  const query = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    origin: '*',
    generator: 'geosearch',
    ggscoord: `${latitude.toFixed(3)}|${longitude.toFixed(3)}`,
    ggsradius: '10000',
    ggslimit: '50',
    prop: 'coordinates|description|pageimages',
    colimit: '50',
    piprop: 'thumbnail',
    pithumbsize: '160',
    pilicense: 'free',
    pilimit: '50',
  });
  const response = await fetchPublic(`https://${language}.wikipedia.org/w/api.php?${query}`);
  return parseNearby(await response.json(), language, { latitude, longitude });
}

/** Indicadores sociais de uma cidade, cada um com o último ano publicado. */
export async function getCityIndicators(cityId: number): Promise<CityIndicators> {
  const ids = INDICATOR_IDS.join('|');
  const response = await fetchPublic(
    `https://servicodados.ibge.gov.br/api/v1/pesquisas/indicadores/${encodeURIComponent(ids)}/resultados/${cityId}`,
  );
  return parseIndicators(await response.json());
}

/** Contorno da cidade, pronto para um SVG. */
export async function getCityOutline(cityId: number): Promise<CityOutline> {
  const response = await fetchPublic(
    `https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${cityId}?formato=${encodeURIComponent('application/vnd.geo+json')}&qualidade=intermediaria`,
  );
  return parseOutline(await response.json());
}

/** Tempo agora e previsão de um ponto, no horário local dele. */
export async function getForecast(latitude: number, longitude: number): Promise<Forecast> {
  const response = await fetchPublic(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&${FORECAST_QUERY}`,
  );
  return parseForecast(await response.json());
}

/** Taxas do Banco Central. As que falharem ficam `null`; só há erro se todas
 * falharem. */
export async function getRates(ids: readonly RateId[] = Object.keys(RATE_SERIES) as RateId[]): Promise<Rates> {
  const today = new Date();
  const answers = await Promise.allSettled(
    ids.map(async (id) => parseLatest(await (await fetchPublic(seriesUrl(id, today))).json())),
  );
  if (answers.every(({ status }) => status === 'rejected')) throw new Error('Central Bank unavailable');
  return Object.fromEntries(
    answers.map((answer, index) => [ids[index], answer.status === 'fulfilled' ? answer.value : null]),
  );
}

/** Medianas do boletim Focus para este ano e o próximo. */
export async function getFocusForecasts(): Promise<FocusForecast[]> {
  return parseFocus(await (await fetchPublic(focusUrl())).json(), new Date().getFullYear());
}

/** Popularidade de um primeiro nome (minúsculo e sem acento) no Censo 2022.
 * `locality` 0 é o Brasil; senão, o código do estado. */
export async function getNameFigures(name: string, locality: number): Promise<NameFigures | 'unknown'> {
  try {
    const response = await fetchPublic(
      `https://servicodados.ibge.gov.br/api/v3/nomes/2022/nome/${encodeURIComponent(name)}?localidade=${locality}`,
    );
    return parseNameFigures(await response.json());
  } catch (error) {
    // O IBGE não divulga nomes muito raros.
    if (error instanceof Error && error.message === 'HTTP 404') return 'unknown';
    throw error;
  }
}

/** Efemérides da Wikipédia para um dia e mês. */
export async function getOnThisDay(language: 'pt' | 'en', type: DayEventType, month: number, day: number): Promise<DayEvent[]> {
  const date = [month, day].map((part) => String(part).padStart(2, '0')).join('/');
  const response = await fetchPublic(`https://api.wikimedia.org/feed/v1/wikipedia/${language}/onthisday/${type}/${date}`);
  return parseOnThisDay(await response.json(), language, type);
}

/** Qualidade do ar agora e até amanhã, no horário local do ponto. */
export async function getAirQuality(latitude: number, longitude: number): Promise<AirQuality> {
  const response = await fetchPublic(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&${AIR_QUERY}`,
  );
  return parseAirQuality(await response.json());
}

/** Todos os bancos com código. */
export async function getBanks(): Promise<Bank[]> {
  return parseBanks(await (await fetchPublic('https://brasilapi.com.br/api/banks/v1')).json());
}

/** Cotação de uma moeda em reais, por dia útil, desde `start` (`AAAA-MM-DD`). */
export async function getRateHistory(currency: string, start: string): Promise<RatePoint[]> {
  const response = await fetchPublic(`https://api.frankfurter.dev/v1/${start}..?base=${currency}&symbols=BRL`);
  return parseRateHistory(await response.json());
}

/** Produto pelo código de barras, já conferido. */
export async function getProduct(barcode: string): Promise<Product | 'unknown'> {
  try {
    const response = await fetchPublic(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json?fields=${PRODUCT_FIELDS}`);
    return parseProduct(await response.json());
  } catch (error) {
    if (error instanceof Error && error.message === 'HTTP 404') return 'unknown';
    throw error;
  }
}
