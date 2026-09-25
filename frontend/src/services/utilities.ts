import { apiGet } from './api';

export interface CepResult {
  cep: string;
  state: string;
  city: string;
  neighborhood: string;
  street: string;
}

export interface CnpjResult {
  cnpj: string;
  razao_social: string;
  nome_fantasia: string;
  descricao_situacao_cadastral: string;
  logradouro: string;
  numero: string;
  bairro: string;
  municipio: string;
  uf: string;
  cep: string;
  ddd_telefone_1: string;
  cnae_fiscal_descricao: string;
}

export interface Feriado {
  date: string;
  name: string;
  type: string;
  weekday?: string;
}

export interface FipeMarca {
  nome: string;
  valor: string;
}

export interface FipeModelo {
  modelo: string;
  valor: string;
}

export interface FipeAno {
  nome: string;
  valor: string;
}

export interface FipeDetalhes {
  valor: string;
  marca: string;
  modelo: string;
  anoModelo: number;
  combustivel: string;
  codigoFipe: string;
  mesReferencia: string;
}

export type FipeVehicleType = 'carros' | 'motos' | 'caminhoes';

export interface CurrencyConversion {
  amount: number;
  base: string;
  date: string;
  rates: Record<string, number>;
}

export interface IpLocation {
  ip: string;
  type: string;
  country: string;
  countryCode: string;
  region: string;
  city: string;
  latitude: number;
  longitude: number;
  timezoneId: string;
  isp: string;
}

export interface StockQuote {
  symbol: string;
  name: string;
  currency: string;
  price: number;
  changePercent: number;
  dayLow: number;
  dayHigh: number;
  previousClose: number;
  marketTime: string;
  priceEarnings: number | null;
  earningsPerShare: number | null;
  logoUrl: string | null;
}

export function getCep(cep: string): Promise<CepResult> {
  return apiGet(`/utilities/cep/${encodeURIComponent(cep)}`);
}

export function getCnpj(cnpj: string): Promise<CnpjResult> {
  return apiGet(`/utilities/cnpj/${encodeURIComponent(cnpj)}`);
}

export function getFeriados(ano: string): Promise<Feriado[]> {
  return apiGet(`/utilities/feriados/${encodeURIComponent(ano)}`);
}

export function getFipeMarcas(tipo: FipeVehicleType): Promise<FipeMarca[]> {
  return apiGet(`/utilities/fipe/marcas/${tipo}`);
}

export function getFipeModelos(tipo: FipeVehicleType, marcaId: string): Promise<FipeModelo[]> {
  return apiGet(`/utilities/fipe/modelos/${tipo}/${encodeURIComponent(marcaId)}`);
}

export function getFipeAnos(tipo: FipeVehicleType, marcaId: string, modeloId: string): Promise<FipeAno[]> {
  return apiGet(`/utilities/fipe/anos/${tipo}/${encodeURIComponent(marcaId)}/${encodeURIComponent(modeloId)}`);
}

export function getFipeDetalhes(tipo: FipeVehicleType, marcaId: string, modeloId: string, anoId: string): Promise<FipeDetalhes> {
  return apiGet(
    `/utilities/fipe/detalhes/${tipo}/${encodeURIComponent(marcaId)}/${encodeURIComponent(modeloId)}/${encodeURIComponent(anoId)}`,
  );
}

export function getCurrencyConversion(from: string, to: string, amount: string): Promise<CurrencyConversion> {
  return apiGet(`/utilities/cambio/${from}/${to}?valor=${encodeURIComponent(amount)}`);
}

export function getIpLocation(ip: string): Promise<IpLocation> {
  return apiGet(`/utilities/ip/${encodeURIComponent(ip.trim())}`);
}

export function getStockQuote(ticker: string): Promise<StockQuote> {
  return apiGet(`/utilities/cotacao/${encodeURIComponent(ticker.trim())}`);
}

export function getStockComparison(tickers: string[]): Promise<StockQuote[]> {
  return apiGet(`/utilities/cotacoes?tickers=${encodeURIComponent(tickers.join(','))}`);
}

export interface StockRankingEntry {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  volume: number;
  logoUrl: string | null;
}

export type StockRankingType = 'altas' | 'baixas' | 'volume';

export function getStockRanking(tipo: StockRankingType, limite = 10): Promise<StockRankingEntry[]> {
  return apiGet(`/utilities/ranking/${tipo}?limite=${limite}`);
}
