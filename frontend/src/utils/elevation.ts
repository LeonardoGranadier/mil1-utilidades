export function parseElevation(raw: unknown): number {
  const value = (raw as { elevation?: unknown[] } | null)?.elevation?.[0];
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Unexpected elevation response');
  return value;
}

/** Pressão do ar em hPa pela atmosfera padrão (ISA), sem contar o tempo do dia. */
export function pressureAt(altitude: number): number {
  return 1013.25 * (1 - 2.25577e-5 * altitude) ** 5.25588;
}

/** Ponto de fervura da água em °C, pela equação de Antoine. */
export function boilingPointAt(altitude: number): number {
  const mmHg = pressureAt(altitude) * 0.750062;
  return 1730.63 / (8.07131 - Math.log10(mmHg)) - 233.426;
}
