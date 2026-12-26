export const WORLD_WIDTH = 1000;
export const WORLD_HEIGHT = 500;

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export function project({ latitude, longitude }: GeoPoint): { x: number; y: number } {
  return { x: ((longitude + 180) / 360) * WORLD_WIDTH, y: ((90 - latitude) / 180) * WORLD_HEIGHT };
}

/** Desenha uma trajetória. Ao cruzar a linha de data, o traço chega à borda
 * do mapa e recomeça do outro lado, em vez de riscar o mundo inteiro. */
export function trackPath(points: GeoPoint[]): string {
  let path = '';
  points.forEach((point, index) => {
    const { x, y } = project(point);
    const previous = points[index - 1];
    if (previous && Math.abs(point.longitude - previous.longitude) > 180) {
      const from = project(previous);
      // Indo para leste sai pela direita; para oeste, pela esquerda.
      const exit = previous.longitude > 0 ? WORLD_WIDTH : 0;
      const entry = WORLD_WIDTH - exit;
      const total = Math.abs(exit - from.x) + Math.abs(x - entry);
      const edgeY = from.y + (y - from.y) * (total === 0 ? 0 : Math.abs(exit - from.x) / total);
      path += `L${exit} ${edgeY.toFixed(1)}M${entry} ${edgeY.toFixed(1)}`;
    }
    path += `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return path;
}
