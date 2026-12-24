import { parseNumberInput } from './normalizeNumberInput';

export interface FuelComparison {
  best: 'ethanol' | 'gasoline' | 'tie';
  /** Preço do etanol dividido pelo da gasolina. */
  priceRatio: number;
  /** Até essa razão o etanol compensa: 0,7 ou a do consumo informado. */
  breakEvenRatio: number;
  /** Preço máximo do etanol para compensar. */
  maxEthanolPrice: number;
  /** Custo por km, só quando o consumo foi informado. */
  costPerKm: { ethanol: number; gasoline: number } | null;
}

export const DEFAULT_BREAK_EVEN_RATIO = 0.7;

/** O posto mostra três casas ("5.899"), e `parseNumberInput` leria isso como
 * milhar (5899). Preço de litro com 1 ou 2 dígitos antes do ponto é decimal. */
export function parseFuelPrice(raw: string): number {
  const text = raw.trim();
  return /^\d{1,2}\.\d{3}$/.test(text) ? Number(text) : parseNumberInput(text);
}

export function compareFuels(
  ethanolPrice: number,
  gasolinePrice: number,
  consumption: { ethanol: number; gasoline: number } | null = null,
): FuelComparison {
  const priceRatio = ethanolPrice / gasolinePrice;
  const breakEvenRatio = consumption ? consumption.ethanol / consumption.gasoline : DEFAULT_BREAK_EVEN_RATIO;
  const difference = priceRatio - breakEvenRatio;
  // Tolerância para o ruído de ponto flutuante (4,20 / 6,00 não dá 0,7 exato).
  const best = Math.abs(difference) < 1e-9 ? 'tie' : difference < 0 ? 'ethanol' : 'gasoline';
  return {
    best,
    priceRatio,
    breakEvenRatio,
    maxEthanolPrice: gasolinePrice * breakEvenRatio,
    costPerKm: consumption
      ? { ethanol: ethanolPrice / consumption.ethanol, gasoline: gasolinePrice / consumption.gasoline }
      : null,
  };
}
