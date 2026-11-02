export type UnitCategory = 'length' | 'weight' | 'volume' | 'temperature';

// Fatores relativos à unidade-base de cada categoria (metro, quilograma,
// litro) — converter é sempre "pra base, depois da base pro destino".
const LENGTH_FACTORS = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 };
const WEIGHT_FACTORS = { mg: 0.000001, g: 0.001, kg: 1, ton: 1000, oz: 0.028349523125, lb: 0.45359237 };
const VOLUME_FACTORS = { ml: 0.001, l: 1, m3: 1000, gal: 3.785411784 };

export const UNIT_LABELS: Record<string, string> = {
  mm: 'Milímetro (mm)',
  cm: 'Centímetro (cm)',
  m: 'Metro (m)',
  km: 'Quilômetro (km)',
  in: 'Polegada (in)',
  ft: 'Pé (ft)',
  yd: 'Jarda (yd)',
  mi: 'Milha (mi)',
  mg: 'Miligrama (mg)',
  g: 'Grama (g)',
  kg: 'Quilograma (kg)',
  ton: 'Tonelada (t)',
  oz: 'Onça (oz)',
  lb: 'Libra (lb)',
  ml: 'Mililitro (ml)',
  l: 'Litro (l)',
  m3: 'Metro cúbico (m³)',
  gal: 'Galão americano (gal)',
  C: 'Celsius (°C)',
  F: 'Fahrenheit (°F)',
  K: 'Kelvin (K)',
};

export const UNIT_OPTIONS: Record<UnitCategory, string[]> = {
  length: Object.keys(LENGTH_FACTORS),
  weight: Object.keys(WEIGHT_FACTORS),
  volume: Object.keys(VOLUME_FACTORS),
  temperature: ['C', 'F', 'K'],
};

function factorsFor(category: Exclude<UnitCategory, 'temperature'>): Record<string, number> {
  return category === 'length' ? LENGTH_FACTORS : category === 'weight' ? WEIGHT_FACTORS : VOLUME_FACTORS;
}

function toCelsius(value: number, unit: string): number {
  if (unit === 'C') return value;
  if (unit === 'F') return ((value - 32) * 5) / 9;
  return value - 273.15; // K
}

function fromCelsius(celsius: number, unit: string): number {
  if (unit === 'C') return celsius;
  if (unit === 'F') return (celsius * 9) / 5 + 32;
  return celsius + 273.15; // K
}

export type ConvertUnitErrorReason = 'unknown-unit' | 'below-absolute-zero';
export type ConvertUnitResult = { ok: true; value: number } | { ok: false; reason: ConvertUnitErrorReason; error: string };

export function convertUnit(value: number, category: UnitCategory, from: string, to: string): ConvertUnitResult {
  if (!UNIT_OPTIONS[category].includes(from) || !UNIT_OPTIONS[category].includes(to)) {
    return { ok: false, reason: 'unknown-unit', error: 'Unidade não reconhecida para esta categoria.' };
  }

  if (category === 'temperature') {
    const celsius = toCelsius(value, from);
    // Abaixo de 0 K não existe; antes, "-300 °C" virava "-26,85 K" (ADR-088).
    // A tolerância evita recusar "-459,67 °F" por arredondamento.
    if (celsius < -273.15 - 1e-9) {
      return { ok: false, reason: 'below-absolute-zero', error: 'Temperatura abaixo do zero absoluto.' };
    }
    return { ok: true, value: fromCelsius(celsius, to) };
  }

  const factors = factorsFor(category);
  const baseValue = value * factors[from];
  return { ok: true, value: baseValue / factors[to] };
}
