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

export const FIPE_VEHICLE_TYPES = ['carros', 'motos', 'caminhoes'] as const;
export type FipeVehicleType = (typeof FIPE_VEHICLE_TYPES)[number];

export interface CurrencyConversion {
  amount: number;
  base: string;
  date: string;
  rates: Record<string, number>;
}

// Resposta bruta do ipwho.is — sempre HTTP 200, mesmo em erro (por isso
// `success` existe: é o único jeito de saber se a consulta deu certo).
export interface IpLocationRaw {
  success: boolean;
  message?: string;
  ip?: string;
  type?: string;
  country?: string;
  country_code?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone?: { id?: string; utc?: string };
  connection?: { isp?: string; org?: string };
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
