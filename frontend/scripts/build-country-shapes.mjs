// Gera src/features/geography/countryShapes.ts com o contorno dos países
// (Natural Earth 1:10m, ponto de vista do Brasil, domínio público — ADR-133).
// Rodar à mão: node scripts/build-country-shapes.mjs [arquivo.geojson]
import { readFile, writeFile } from 'node:fs/promises';

const SOURCE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_countries_bra.geojson';
/** Desvio máximo do traço, na moldura de 1000 x 500. */
const TOLERANCE = 0.22;
/** Ilhas menores que isto somem, menos a maior de cada país. */
const MIN_AREA = 0.3;
/** Países que cabem nisto viram também um ponto, para dar para tocar. */
const SMALL = 3.2;

async function load() {
  if (process.argv[2]) return readFile(process.argv[2], 'utf8');
  const response = await fetch(SOURCE);
  if (!response.ok) throw new Error(`Natural Earth ${response.status}`);
  return response.text();
}
const { features } = JSON.parse(await load());
const countriesFile = await readFile(new URL('../src/features/geography/countries.ts', import.meta.url), 'utf8');
const known = new Set([...countriesFile.matchAll(/"code":\s*"([A-Z]{2})"/g)].map(([, code]) => code));

const project = ([lon, lat]) => [((lon + 180) / 360) * 1000, ((90 - lat) / 180) * 500];
const keyOf = ([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`;
const area = (ring) => Math.abs(ring.reduce((sum, [x, y], i) => sum + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * y, 0) / 2);

const places = features.map(({ properties, geometry }) => {
  const iso = properties.ISO_A2_EH ?? properties.ISO_A2;
  const rings = (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).flat().map((ring) => ring.slice(0, -1).map(project));
  const largest = Math.max(...rings.map(area));
  return { code: /^[A-Z]{2}$/.test(iso) ? iso : '', rings: rings.filter((ring) => area(ring) >= MIN_AREA || area(ring) === largest) };
});

// Cada fronteira é dividida onde os vizinhos mudam e simplificada uma vez só,
// sempre no mesmo sentido. Assim os dois lados continuam iguais, sem frestas.
const neighbours = new Map();
for (const { rings } of places) {
  for (const ring of rings) {
    ring.forEach((point, i) => {
      const near = neighbours.get(keyOf(point)) ?? new Set();
      near.add(keyOf(ring[(i + 1) % ring.length])).add(keyOf(ring[(i - 1 + ring.length) % ring.length]));
      neighbours.set(keyOf(point), near);
    });
  }
}
function reduce(line) {
  const keep = new Set([0, line.length - 1]);
  const stack = [[0, line.length - 1]];
  while (stack.length > 0) {
    const [from, to] = stack.pop();
    const [[ax, ay], [bx, by]] = [line[from], line[to]];
    const length = Math.hypot(bx - ax, by - ay);
    let far = 0;
    let index = -1;
    for (let i = from + 1; i < to; i += 1) {
      const [x, y] = line[i];
      const distance = length === 0 ? Math.hypot(x - ax, y - ay) : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length;
      if (distance > far) [far, index] = [distance, i];
    }
    if (far > TOLERANCE) {
      keep.add(index);
      stack.push([from, index], [index, to]);
    }
  }
  return line.filter((_, i) => keep.has(i));
}
function simplify(ring) {
  const start = Math.max(0, ring.findIndex((point) => neighbours.get(keyOf(point)).size > 2));
  const closed = [...ring.slice(start), ...ring.slice(0, start + 1)];
  const result = [];
  let from = 0;
  for (let i = 1; i < closed.length; i += 1) {
    if (i < closed.length - 1 && neighbours.get(keyOf(closed[i])).size <= 2) continue;
    const arc = closed.slice(from, i + 1);
    const flipped = keyOf(arc[0]) > keyOf(arc[arc.length - 1]);
    const short = reduce(flipped ? arc.reverse() : arc);
    result.push(...(flipped ? short.reverse() : short).slice(0, -1));
    from = i;
  }
  return result;
}

const round = (n) => Math.round(n * 10) / 10;
// Décimos inteiros e passos relativos: metade do tamanho do arquivo.
const draw = (ring) => {
  const points = ring.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]).filter(([x, y], i, all) => i === 0 || x !== all[i - 1][0] || y !== all[i - 1][1]);
  if (points.length < 3) return '';
  const steps = points.slice(1).map(([x, y], i) => `${x - points[i][0]} ${y - points[i][1]}`);
  return `M${points[0].join(' ')}l${steps.join(' ')}z`.replaceAll(' -', '-');
};
// Territórios distantes (Ilhas Christmas, Clipperton) vêm à parte com o código
// do país: só a maior forma de cada código pode virar ponto.
const biggest = new Map();
for (const { code, rings } of places) biggest.set(code, Math.max(biggest.get(code) ?? 0, ...rings.map(area)));
const shapes = places.flatMap(({ code, rings }) => {
  const path = rings.map(simplify).map(draw).join('');
  const main = rings.reduce((best, ring) => (area(ring) > area(best) ? ring : best));
  const [xs, ys] = [main.map(([x]) => x), main.map(([, y]) => y)];
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const small = Math.max(right - left, bottom - top) < SMALL;
  const dot = known.has(code) && small && area(main) === biggest.get(code) ? [round((left + right) / 2), round((top + bottom) / 2)] : undefined;
  return path || dot ? [{ code, ...(dot && { dot }), path }] : [];
});

const missing = [...known].filter((code) => !shapes.some((shape) => shape.code === code));
if (missing.length > 0) throw new Error(`Sem contorno: ${missing.join(', ')}`);

const text = `// Gerado por scripts/build-country-shapes.mjs — não editar à mão. Fonte: Natural Earth.
export interface CountryShape {
  /** ISO de duas letras; vazio quando o território não tem um. */
  code: string;
  /** Centro dos países pequenos demais para tocar. */
  dot?: [number, number];
  /** Em décimos da moldura: desenhar com scale(0.1). */
  path: string;
}

/** Fronteiras no ponto de vista do Brasil, em uma moldura de 1000 x 500. */
export const COUNTRY_SHAPES: CountryShape[] = [
${shapes.map((shape) => `  ${JSON.stringify(shape)},`).join('\n')}
];
`;
await writeFile(new URL('../src/features/geography/countryShapes.ts', import.meta.url), text);
console.log(`${shapes.length} formas, ${shapes.filter(({ dot }) => dot).length} pontos, ${Math.round(text.length / 1024)} KB`);
