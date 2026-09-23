import { BadRequestException, Injectable } from '@nestjs/common';
import { fetchBrasilApi } from './brasil-api.client.js';
import {
  FIPE_VEHICLE_TYPES,
  type CepResult,
  type CnpjResult,
  type Feriado,
  type FipeAno,
  type FipeDetalhes,
  type FipeMarca,
  type FipeModelo,
  type FipeVehicleType,
} from './utilities.types.js';

function onlyDigits(input: string): string {
  return input.replace(/\D/g, '');
}

/** Os IDs de marca/modelo/ano da FIPE vêm da própria BrasilAPI (nunca
 * digitados à mão pelo usuário) — mas como viram parte da URL da próxima
 * chamada, valida-se o formato mesmo assim (defesa em profundidade, não
 * confiar que o cliente sempre manda de volta exatamente o que recebeu). */
const SAFE_ID = /^[\w-]+$/;

function assertSafeId(value: string, label: string): void {
  if (!SAFE_ID.test(value)) {
    throw new BadRequestException(`${label} inválido.`);
  }
}

function assertVehicleType(tipo: string): asserts tipo is FipeVehicleType {
  if (!FIPE_VEHICLE_TYPES.includes(tipo as FipeVehicleType)) {
    throw new BadRequestException(`Tipo de veículo deve ser um de: ${FIPE_VEHICLE_TYPES.join(', ')}.`);
  }
}

/**
 * Consultas a serviços públicos gratuitos (BrasilAPI — comunidade,
 * sem chave, ver ADR-029): CEP, CNPJ, feriados nacionais e tabela FIPE.
 * Nenhum estado próprio — cada método só valida e repassa pra BrasilAPI.
 */
@Injectable()
export class UtilitiesService {
  // Todo método é `async` de propósito, mesmo quando o corpo não tem
  // nenhum `await` — sem isso, a validação que lança ANTES do `return
  // fetchBrasilApi(...)` joga uma exceção SÍNCRONA em vez de devolver uma
  // Promise rejeitada. O Nest lida bem com os dois casos (o controller
  // funciona do mesmo jeito), mas testar com `.rejects.toThrow()` só
  // funciona de verdade com uma Promise rejeitada — achado escrevendo os
  // testes deste próprio serviço.
  async getCep(cep: string): Promise<CepResult> {
    const digits = onlyDigits(cep);
    if (digits.length !== 8) {
      throw new BadRequestException('CEP deve ter 8 dígitos.');
    }
    return fetchBrasilApi<CepResult>(`/cep/v1/${digits}`, 'CEP não encontrado.');
  }

  async getCnpj(cnpj: string): Promise<CnpjResult> {
    const digits = onlyDigits(cnpj);
    if (digits.length !== 14) {
      throw new BadRequestException('CNPJ deve ter 14 dígitos.');
    }
    return fetchBrasilApi<CnpjResult>(`/cnpj/v1/${digits}`, 'CNPJ não encontrado.');
  }

  // Só feriados NACIONAIS — a BrasilAPI (e nenhuma outra fonte gratuita
  // conhecida) não cobre feriados estaduais/municipais, que variam por
  // estado/cidade e não têm uma fonte única e confiável. Ver ADR-029.
  async getFeriados(ano: string): Promise<Feriado[]> {
    if (!/^\d{4}$/.test(ano)) {
      throw new BadRequestException('Ano deve ter 4 dígitos (ex.: 2026).');
    }
    return fetchBrasilApi<Feriado[]>(`/feriados/v1/${ano}`, 'Nenhum feriado encontrado para esse ano.');
  }

  async getFipeMarcas(tipo: string): Promise<FipeMarca[]> {
    assertVehicleType(tipo);
    return fetchBrasilApi<FipeMarca[]>(`/fipe/marcas/v1/${tipo}`, 'Nenhuma marca encontrada.');
  }

  async getFipeModelos(tipo: string, marcaId: string): Promise<FipeModelo[]> {
    assertVehicleType(tipo);
    assertSafeId(marcaId, 'Código da marca');
    return fetchBrasilApi<FipeModelo[]>(`/fipe/veiculos/v1/${tipo}/${marcaId}`, 'Nenhum modelo encontrado para essa marca.');
  }

  async getFipeAnos(tipo: string, marcaId: string, modeloId: string): Promise<FipeAno[]> {
    assertVehicleType(tipo);
    assertSafeId(marcaId, 'Código da marca');
    assertSafeId(modeloId, 'Código do modelo');
    return fetchBrasilApi<FipeAno[]>(`/fipe/anos/v1/${tipo}/${marcaId}/${modeloId}`, 'Nenhum ano encontrado para esse modelo.');
  }

  async getFipeDetalhes(tipo: string, marcaId: string, modeloId: string, anoId: string): Promise<FipeDetalhes> {
    assertVehicleType(tipo);
    assertSafeId(marcaId, 'Código da marca');
    assertSafeId(modeloId, 'Código do modelo');
    assertSafeId(anoId, 'Código do ano');
    return fetchBrasilApi<FipeDetalhes>(
      `/fipe/detalhes/v1/${tipo}/${marcaId}/${modeloId}/${anoId}`,
      'Não foi possível encontrar o preço para essa combinação de marca/modelo/ano.',
    );
  }
}
