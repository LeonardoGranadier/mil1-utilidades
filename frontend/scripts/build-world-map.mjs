// Gera src/features/geography/worldLand.ts com o contorno dos continentes
// (Natural Earth 1:110m, domínio público — ADR-104). Rodar à mão:
//   node scripts/build-world-map.mjs
import { writeFile } from 'node:fs/promises';

const response = await fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson');
if (!response.ok) throw new Error(`Natural Earth ${response.status}`);
const { features } = await response.json();
const round = (n) => Math.round(n * 10) / 10;
const path = features
  .flatMap(({ geometry }) => (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates))
  .flat()
  .map((ring) => `M${ring.map(([lon, lat]) => `${round(((lon + 180) / 360) * 1000)} ${round(((90 - lat) / 180) * 500)}`).join('L')}Z`)
  .join('');

await writeFile(new URL('../src/features/geography/worldLand.ts', import.meta.url), `// Gerado por scripts/build-world-map.mjs — não editar à mão. Fonte: Natural Earth.
/** Continentes em projeção equirretangular, numa moldura de 1000 x 500. */
export const WORLD_LAND = '${path}';
`);
console.log(`${features.length} formas, ${Math.round(path.length / 1024)} KB`);
