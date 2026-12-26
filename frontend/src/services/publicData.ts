// Fontes públicas consultadas direto pelo navegador, sem passar pelo nosso
// backend (ADR-101). As três liberam CORS para qualquer origem. A Caixa
// recusa (403) o servidor do Railway, então aqui não é só economia.
import { FIRST_MONTH, parseIndexSeries, type IndexId, type MonthlyRate } from '../utils/inflation';
import { parseLotteryResult, type LotteryId, type LotteryResult } from '../utils/lottery';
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
