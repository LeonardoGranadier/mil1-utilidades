import { parsePageSelection } from './parse-page-selection.js';

// Ponto de partida (SKILL.md §95): cada grupo gera um PDF novo via pdf-lib,
// sem processo filho — barato, mas ainda assim vale um teto contra abuso
// (ex.: milhares de grupos de 1 página cada).
export const MAX_SPLIT_GROUPS = 50;

/**
 * Faz o parse de vários grupos de páginas separados por ";" (ex.:
 * "1-3;4-6;7"), cada um no mesmo formato aceito por parsePageSelection.
 * Cada grupo vira um PDF separado no resultado final (POST /pdf/split).
 *
 * Lança Error com mensagem segura para mostrar ao usuário.
 */
export function parseGroupSelections(input: string, totalPages: number): number[][] {
  const groups = input
    .split(';')
    .map((group) => group.trim())
    .filter((group) => group.length > 0);

  if (groups.length === 0) {
    throw new Error('Informe ao menos um grupo de páginas (ex.: "1-3;4-6;7").');
  }

  if (groups.length > MAX_SPLIT_GROUPS) {
    throw new Error(`No máximo ${MAX_SPLIT_GROUPS} grupos por vez.`);
  }

  return groups.map((group, index) => {
    try {
      return parsePageSelection(group, totalPages);
    } catch (error) {
      throw new Error(`Grupo ${index + 1} ("${group}"): ${error instanceof Error ? error.message : 'seleção inválida.'}`);
    }
  });
}
