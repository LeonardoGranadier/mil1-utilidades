// Fontes públicas consultadas direto pelo navegador, sem passar pelo nosso
// backend (ADR-101 a ADR-116). Todas liberam CORS para qualquer origem. A Caixa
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
import { parseDnsAnswer, readMail, type DnsReport, type RecordType } from '../utils/dnsRecords';
import { domainCandidates, parseDomain, rdapServer, type DomainInfo } from '../utils/domainInfo';
import { parseGithub, type GithubProfile } from '../utils/githubProfile';
import { parseDownloads, parseManifest, parseVulnerabilities, type NpmPackage, type Vulnerability } from '../utils/npmPackage';
import {
  ECOSYSTEMS,
  parseVersionDetails,
  parseVersions,
  type Ecosystem,
  type Library,
  type LibraryCheck,
  type LibrarySummary,
  type VersionDetails,
} from '../utils/libraries';
import { parsePythonRelease, type PythonPackage } from '../utils/pythonPackage';
import {
  BRAZIL_PLACE,
  parseFacet,
  parseMatch,
  parseSpecies,
  parseSpeciesList,
  parseThreat,
  stateFromGadm,
  type FoundSpecies,
  type Species,
  type SpeciesRange,
} from '../utils/species';
import { parseWordEntries, type WordEntry } from '../utils/englishDictionary';
import { parseSunlight } from '../utils/solarEnergy';
import { BOOK_FIELDS, mergeBooks, parseBooks, parseBrazilianBook, type Book } from '../utils/books';
import { CLIMATE_FIELDS, climatePeriod, parseClimate, parsePastDay, PAST_DAY_FIELDS, type ClimateMonth, type PastDay } from '../utils/climate';
import { parseElevation } from '../utils/elevation';
import { parseHolidayCountries, parseHolidays, type WorldHoliday } from '../utils/worldHolidays';
import { parseNearby, type NearbyArticle } from '../utils/nearby';
import { nextOrbitTimestamps, parsePosition, type StationPosition } from '../utils/spaceStation';
import { FIRST_MONTH, parseIndexSeries, type IndexId, type MonthlyRate } from '../utils/inflation';
import { parseLotteryResult, type LotteryId, type LotteryResult } from '../utils/lottery';
import { parseCities, parseStateFigures, type AggregateResponse, type City, type StateFigures } from '../utils/stateData';
import { countInRange, sha1Hex } from '../utils/leakedPassword';

const TIMEOUT_MS = 15_000;

async function fetchPublic(url: string, headers?: Record<string, string>, body?: string): Promise<Response> {
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    body,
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

/** Sol de cada mês em um ponto: média da NASA de 2001 a 2025. */
export async function getSunlight(latitude: number, longitude: number): Promise<number[]> {
  const response = await fetchPublic(
    `https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN&community=RE&format=JSON&latitude=${latitude}&longitude=${longitude}`,
  );
  return parseSunlight(await response.json());
}

/** Significados de uma palavra em inglês; lista vazia se ela não existe. */
export async function getWordEntries(word: string): Promise<WordEntry[]> {
  try {
    const response = await fetchPublic(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    return parseWordEntries(await response.json());
  } catch (error) {
    if (isStatus(error, 404)) return [];
    throw error;
  }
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

const isStatus = (error: unknown, ...codes: number[]) => error instanceof Error && codes.some((code) => error.message === `HTTP ${code}`);

/** Registros de DNS de um nome já conferido, pela Cloudflare. */
export async function getDns(host: string): Promise<DnsReport | 'unknown'> {
  const query = async (name: string, type: RecordType) => {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`;
    return parseDnsAnswer(await (await fetchPublic(url, { Accept: 'application/dns-json' })).json(), type);
  };
  const types: RecordType[] = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT'];
  const [answers, dmarc] = await Promise.all([
    Promise.all(types.map((type) => query(host, type))),
    query(`_dmarc.${host}`, 'TXT'),
  ]);
  if (answers.every((answer) => answer === 'missing')) return 'unknown';
  const records = Object.fromEntries(
    types.map((type, index) => {
      const answer = answers[index];
      return [type, answer === 'missing' ? [] : answer];
    }),
  ) as DnsReport['records'];
  return { records, mail: readMail(records.MX, records.TXT, dmarc === 'missing' ? [] : dmarc) };
}

let rdapList: Promise<unknown> | null = null;

/** Dados de registro de um domínio, no servidor oficial do final dele.
 * `'unsupported'`: esse final não oferece a consulta. */
export async function getDomain(host: string): Promise<DomainInfo | 'unknown' | 'unsupported'> {
  let server: string | null = 'https://rdap.registro.br/';
  if (!host.endsWith('.br')) {
    rdapList ??= fetchPublic('https://data.iana.org/rdap/dns.json').then((response) => response.json());
    try {
      server = rdapServer(await rdapList, host);
    } catch (error) {
      rdapList = null;
      throw error;
    }
  }
  if (!server) return 'unsupported';
  let refused: unknown = null;
  let missing = false;
  for (const name of domainCandidates(host)) {
    try {
      const domain = parseDomain(await (await fetchPublic(`${server}domain/${name}`)).json());
      if (domain) return domain;
      missing = true;
    } catch (error) {
      // Para um subdomínio, uns registros respondem 404 e outros, 400.
      if (isStatus(error, 404)) missing = true;
      else if (isStatus(error, 400)) refused = error;
      else throw error;
    }
  }
  // Só diz que não existe se o registro disse isso.
  if (!missing) throw refused;
  return 'unknown';
}

const JSON_HEADERS = { 'Content-Type': 'application/json' };

/** Falhas conhecidas de uma versão. Para uma biblioteca que não existe, o OSV
 * responde o mesmo que para uma sem falhas. */
async function getFlaws(ecosystem: Ecosystem, name: string, version: string): Promise<Vulnerability[]> {
  const query = JSON.stringify({ package: { name, ecosystem }, version });
  const response = await fetchPublic('https://api.osv.dev/v1/query', JSON_HEADERS, query);
  return parseVulnerabilities(await response.json(), name, version);
}

/** Pacote do npm, com downloads e falhas conhecidas (OSV) da versão. */
export async function getNpmPackage(name: string, version: string): Promise<NpmPackage | 'unknown'> {
  let manifest;
  try {
    const url = `https://registry.npmjs.org/${name.replace('/', '%2F')}/${encodeURIComponent(version)}`;
    manifest = parseManifest(await (await fetchPublic(url)).json());
  } catch (error) {
    if (isStatus(error, 404)) return 'unknown';
    throw error;
  }
  // Uma parte fora do ar não esconde o resto.
  const [downloads, vulnerabilities] = await Promise.all([
    fetchPublic(`https://api.npmjs.org/downloads/range/last-year/${manifest.name}`)
      .then(async (response) => parseDownloads(await response.json()))
      .catch(() => []),
    getFlaws('npm', manifest.name, manifest.version).catch(() => null),
  ]);
  return { ...manifest, downloads, vulnerabilities };
}

/** Perfil público do GitHub. `'limit'`: passou das 60 consultas por hora. */
export async function getGithubProfile(login: string): Promise<GithubProfile | 'unknown' | 'limit'> {
  const url = `https://api.github.com/users/${login}`;
  try {
    const [user, repos] = await Promise.all([fetchPublic(url), fetchPublic(`${url}/repos?per_page=100&sort=pushed`)]);
    return parseGithub(await user.json(), await repos.json());
  } catch (error) {
    if (isStatus(error, 404)) return 'unknown';
    if (isStatus(error, 403, 429)) return 'limit';
    throw error;
  }
}

/** Altitude em metros. */
export async function getElevation(latitude: number, longitude: number): Promise<number> {
  const response = await fetchPublic(`https://api.open-meteo.com/v1/elevation?latitude=${latitude}&longitude=${longitude}`);
  return parseElevation(await response.json());
}

async function getHistory(latitude: number, longitude: number, start: string, end: string, fields: string): Promise<unknown> {
  const response = await fetchPublic(
    `https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=${start}&end_date=${end}&daily=${fields}&timezone=auto`,
  );
  return response.json();
}

/** O tempo em um dia que já passou; 'unknown' se ainda não há dados dele. */
export async function getPastDay(latitude: number, longitude: number, date: string): Promise<PastDay | 'unknown'> {
  return parsePastDay(await getHistory(latitude, longitude, date, date, PAST_DAY_FIELDS)) ?? 'unknown';
}

/** Médias de cada mês nos últimos 10 anos completos. */
export async function getClimate(latitude: number, longitude: number): Promise<ClimateMonth[]> {
  const [first, last] = climatePeriod();
  return parseClimate(await getHistory(latitude, longitude, `${first}-01-01`, `${last}-12-31`, CLIMATE_FIELDS));
}

/** Siglas dos países com feriados cadastrados. */
export async function getHolidayCountries(): Promise<string[]> {
  return parseHolidayCountries(await (await fetchPublic('https://date.nager.at/api/v3/AvailableCountries')).json());
}

export async function getWorldHolidays(country: string, year: number): Promise<WorldHoliday[]> {
  const response = await fetchPublic(`https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`);
  // 204, sem corpo, quando não há feriados cadastrados.
  return response.status === 204 ? [] : parseHolidays(await response.json());
}

async function searchBooks(search: string, language: 'pt' | 'en', limit: number, exact: boolean): Promise<Book[]> {
  const response = await fetchPublic(
    `https://openlibrary.org/search.json?${search}&limit=${limit}&lang=${language}&fields=${BOOK_FIELDS}`,
  );
  return parseBooks(await response.json(), exact);
}

async function getBrazilianBook(isbn: string): Promise<Book | null> {
  try {
    return parseBrazilianBook(await (await fetchPublic(`https://brasilapi.com.br/api/isbn/v1/${isbn}`)).json());
  } catch (error) {
    // Para ISBN de fora do Brasil, ela responde 400.
    if (isStatus(error, 400) || isStatus(error, 404)) return null;
    throw error;
  }
}

/** `query` vem de `parseBookQuery`. */
export async function getBooks(query: string, language: 'pt' | 'en'): Promise<Book[]> {
  if (!query.startsWith('isbn:')) {
    return searchBooks(`q=${encodeURIComponent(query.slice('text:'.length))}`, language, 10, false);
  }
  const isbn = query.slice('isbn:'.length);
  const [world, brazil] = await Promise.allSettled([searchBooks(`isbn=${isbn}`, language, 1, true), getBrazilianBook(isbn)]);
  const book = mergeBooks(
    world.status === 'fulfilled' ? (world.value[0] ?? null) : null,
    brazil.status === 'fulfilled' ? brazil.value : null,
  );
  if (book) return [book];
  // Só dá para dizer que o livro não existe se as duas responderam.
  const failure = [world, brazil].find((result) => result.status === 'rejected');
  if (failure) throw failure.reason;
  return [];
}

/** Pacote do PyPI; sem `version`, a atual. */
export async function getPythonPackage(name: string, version: string): Promise<PythonPackage | 'unknown'> {
  try {
    const path = version ? `${name}/${encodeURIComponent(version)}` : name;
    const release = parsePythonRelease(await (await fetchPublic(`https://pypi.org/pypi/${path}/json`)).json());
    return { ...release, vulnerabilities: await getFlaws('PyPI', release.name, release.version).catch(() => null) };
  } catch (error) {
    if (isStatus(error, 404)) return 'unknown';
    throw error;
  }
}

const depsUrl = (ecosystem: Ecosystem, name: string) =>
  `https://api.deps.dev/v3/systems/${ECOSYSTEMS[ecosystem].system}/packages/${encodeURIComponent(name)}`;
const depsVersionUrl = (ecosystem: Ecosystem, { name, version }: Library) =>
  `${depsUrl(ecosystem, name)}/versions/${encodeURIComponent(ecosystem === 'Go' ? `v${version.replace(/^v/, '')}` : version)}`;

async function versionExists(ecosystem: Ecosystem, library: Library): Promise<boolean | null> {
  try {
    await fetchPublic(depsVersionUrl(ecosystem, library));
    return true;
  } catch (error) {
    return isStatus(error, 404) ? false : null;
  }
}

/** Poucos pedidos por vez, para não sobrecarregar um serviço gratuito. */
async function mapInTurns<T, R>(items: T[], run: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await run(items[index], index);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return results;
}

/** Procura falhas conhecidas em uma lista de bibliotecas. */
export async function checkLibraries(ecosystem: Ecosystem, libraries: Library[]): Promise<LibraryCheck[]> {
  const queries = libraries.map(({ name, version }) => ({ package: { name, ecosystem }, version }));
  const response = await fetchPublic('https://api.osv.dev/v1/querybatch', JSON_HEADERS, JSON.stringify({ queries }));
  const { results } = (await response.json()) as { results?: { vulns?: unknown[] }[] };
  if (results?.length !== libraries.length) throw new Error('Unexpected batch response');

  return mapInTurns(libraries, async (library, index) => {
    if (results[index]?.vulns?.length) {
      const flaws = await getFlaws(ecosystem, library.name, library.version).catch(() => null);
      return { ...library, flaws, exists: true };
    }
    return { ...library, flaws: [], exists: await versionExists(ecosystem, library) };
  });
}

/** Direto da origem: o deps.dev demora a calcular as das versões novas. */
async function countDependencies(ecosystem: Ecosystem, name: string, version: string): Promise<number | null> {
  if (ecosystem === 'npm') {
    const url = `https://registry.npmjs.org/${name.replace('/', '%2F')}/${encodeURIComponent(version)}`;
    return parseManifest(await (await fetchPublic(url)).json()).dependencies;
  }
  if (ecosystem === 'PyPI') {
    const url = `https://pypi.org/pypi/${name}/${encodeURIComponent(version)}/json`;
    return parsePythonRelease(await (await fetchPublic(url)).json()).dependencies.length;
  }
  return null;
}

/** Resumo da versão atual, para comparar. */
export async function getLibrarySummary(ecosystem: Ecosystem, name: string): Promise<LibrarySummary | 'unknown'> {
  let history;
  try {
    history = parseVersions(await (await fetchPublic(depsUrl(ecosystem, name))).json());
  } catch (error) {
    if (isStatus(error, 404)) return 'unknown';
    throw error;
  }
  const { version } = history.current;
  const url = depsVersionUrl(ecosystem, { name, version });
  const read = async (address: string) => (await fetchPublic(address)).json() as Promise<Record<string, unknown>>;
  const count = (value: unknown) => (typeof value === 'number' ? value : null);
  // Uma parte fora do ar não esconde o resto.
  const [[details, project], dependencies, weeklyDownloads, flaws] = await Promise.all([
    read(url)
      .then(async (raw) => {
        const parsed = parseVersionDetails(raw);
        const found = parsed.project && (await read(`https://api.deps.dev/v3/projects/${encodeURIComponent(parsed.project)}`).catch(() => null));
        return [parsed, found] as const;
      })
      .catch((): [VersionDetails, null] => [{ licenses: [], project: null }, null]),
    countDependencies(ecosystem, name, version).catch(() => null),
    ecosystem === 'npm'
      ? read(`https://api.npmjs.org/downloads/point/last-week/${name}`)
          .then(({ downloads }) => count(downloads))
          .catch(() => null)
      : null,
    getFlaws(ecosystem, name, version.replace(/^v/, ''))
      .then(({ length }) => length)
      .catch(() => null),
  ]);
  return {
    name,
    ...history,
    ...details,
    stars: count(project ? project.starsCount : null),
    openIssues: count(project ? project.openIssuesCount : null),
    dependencies,
    weeklyDownloads,
    flaws,
  };
}

const INATURALIST = 'https://api.inaturalist.org/v1/taxa';
const speciesLocale = (language: 'pt' | 'en') =>
  language === 'pt' ? `locale=pt-BR&preferred_place_id=${BRAZIL_PLACE}` : 'locale=en';

/** Animais, plantas e fungos pelo nome popular ou científico. */
export async function searchSpecies(query: string, language: 'pt' | 'en'): Promise<FoundSpecies[]> {
  const url = `${INATURALIST}/autocomplete?q=${encodeURIComponent(query)}&per_page=30&${speciesLocale(language)}`;
  return parseSpeciesList(await (await fetchPublic(url)).json(), query);
}

export async function getSpecies(id: number, language: 'pt' | 'en'): Promise<Species> {
  return parseSpecies(await (await fetchPublic(`${INATURALIST}/${id}?${speciesLocale(language)}`)).json());
}

const GBIF = 'https://api.gbif.org/v1';

/** Onde a espécie já foi registrada; `null` se o GBIF não a conhece. */
export async function getSpeciesRange(scientific: string, rank: string, kingdom: string): Promise<SpeciesRange | null> {
  const read = async (path: string) => (await fetchPublic(`${GBIF}${path}`)).json() as Promise<unknown>;
  const query = new URLSearchParams({ name: scientific, rank: rank.toUpperCase(), ...(kingdom && { kingdom }) });
  const key = parseMatch(await read(`/species/match?${query}`));
  if (key === null) return null;
  const search = `/occurrence/search?taxonKey=${key}&limit=0&occurrenceStatus=PRESENT&hasGeospatialIssue=false`;
  const [countries, states, threat] = await Promise.all([
    read(`${search}&facet=country&facetLimit=12`).then(parseFacet),
    read(`${search}&country=BR&facet=gadmLevel1Gid&facetLimit=60`).then(parseFacet),
    // Só espécies têm avaliação; sem ela, a resposta vem vazia.
    rank === 'species' ? read(`/species/${key}/iucnRedListCategory`).then(parseThreat).catch(() => null) : null,
  ]);
  return {
    key,
    records: countries.count,
    countries: countries.names.filter((code) => code !== 'ZZ'),
    states: states.names.flatMap((id) => stateFromGadm(id) ?? []),
    threat,
  };
}
