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
