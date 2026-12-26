import type { Continent } from '../features/geography/countries';

export type MapRegion = 'world' | Continent | 'caribbean';

/** Recortes do mapa de 1000 x 500: x, y, largura e altura. A Oceania passa da
 * borda direita porque Samoa, Tonga e Kiribati ficam depois do meridiano 180. */
export const REGION_BOXES: Record<MapRegion, [number, number, number, number]> = {
  world: [0, 0, 1000, 500],
  africa: [425, 142, 256, 208],
  america: [28, 40, 392, 370],
  caribbean: [244, 170, 100, 62],
  asia: [566, 90, 354, 196],
  europe: [428, 46, 200, 112],
  oceania: [803, 190, 270, 196],
};

export interface MapDot {
  code: string;
  x: number;
  y: number;
}

/** Ponto mais perto do toque, até `reach` de distância. */
export function nearestDot(dots: MapDot[], x: number, y: number, reach: number): MapDot | null {
  let best: MapDot | null = null;
  let shortest = reach;
  for (const dot of dots) {
    const distance = Math.hypot(dot.x - x, dot.y - y);
    if (distance <= shortest) [best, shortest] = [dot, distance];
  }
  return best;
}
