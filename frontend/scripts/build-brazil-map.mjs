// Gera src/features/geography/brazilStates.ts com o contorno dos 27 estados
// (malha do IBGE, ADR-102). Rodar à mão, só se o IBGE revisar a malha:
//   node scripts/build-brazil-map.mjs
import { writeFile } from 'node:fs/promises';

const API = 'https://servicodados.ibge.gov.br/api';
const WIDTH = 1000;
// Ilhas oceânicas (Trindade e Martim Vaz, Noronha) ficam a centenas de
// quilômetros da costa e encolheriam o mapa inteiro.
const MAX_LONGITUDE = -34.5;

const CAPITALS = {
  RO: 'Porto Velho', AC: 'Rio Branco', AM: 'Manaus', RR: 'Boa Vista', PA: 'Belém', AP: 'Macapá', TO: 'Palmas',
  MA: 'São Luís', PI: 'Teresina', CE: 'Fortaleza', RN: 'Natal', PB: 'João Pessoa', PE: 'Recife', AL: 'Maceió',
  SE: 'Aracaju', BA: 'Salvador', MG: 'Belo Horizonte', ES: 'Vitória', RJ: 'Rio de Janeiro', SP: 'São Paulo',
  PR: 'Curitiba', SC: 'Florianópolis', RS: 'Porto Alegre', MS: 'Campo Grande', MT: 'Cuiabá', GO: 'Goiânia', DF: 'Brasília',
};

const get = async (path) => {
  const response = await fetch(API + path);
  if (!response.ok) throw new Error(`${response.status} ${path}`);
  return response.json();
};

const [mesh, states] = await Promise.all([
  get('/v3/malhas/paises/BR?intrarregiao=UF&formato=application/vnd.geo+json&qualidade=minima'),
  get('/v1/localidades/estados'),
]);

const shapes = mesh.features.map(({ properties, geometry }) => ({
  id: Number(properties.codarea),
  rings: (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates)
    .filter(([outer]) => outer.every(([longitude]) => longitude < MAX_LONGITUDE))
    .flat(),
}));

const points = shapes.flatMap(({ rings }) => rings.flat());
const [west, east] = [Math.min(...points.map(([x]) => x)), Math.max(...points.map(([x]) => x))];
const [south, north] = [Math.min(...points.map(([, y]) => y)), Math.max(...points.map(([, y]) => y))];
// Encolhe a longitude pela latitude média, senão o país sai achatado.
const squeeze = Math.cos((((south + north) / 2) * Math.PI) / 180);
const scale = WIDTH / ((east - west) * squeeze);
const project = ([x, y]) => [Math.round((x - west) * squeeze * scale * 10) / 10, Math.round((north - y) * scale * 10) / 10];

const data = shapes.map(({ id, rings }) => {
  const { sigla, nome, regiao } = states.find((state) => state.id === id);
  const projected = rings.map((ring) => ring.map(project));
  const xs = projected.flat().map(([x]) => x);
  const ys = projected.flat().map(([, y]) => y);
  const round = (n) => Math.round(n * 10) / 10;
  return {
    id, uf: sigla, name: nome, capital: CAPITALS[sigla], region: regiao.sigla,
    box: [Math.min(...xs), Math.min(...ys), round(Math.max(...xs) - Math.min(...xs)), round(Math.max(...ys) - Math.min(...ys))],
    path: projected.map((ring) => `M${ring.map((point) => point.join(' ')).join('L')}Z`).join(''),
  };
}).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

const height = Math.ceil((north - south) * scale);
await writeFile(
  new URL('../src/features/geography/brazilStates.ts', import.meta.url),
  `// Gerado por scripts/build-brazil-map.mjs — não editar à mão. Fonte: IBGE.
export type Region = 'N' | 'NE' | 'CO' | 'SE' | 'S';

export interface BrazilState {
  /** Código do IBGE. */
  id: number;
  uf: string;
  name: string;
  capital: string;
  region: Region;
  /** Moldura do contorno dentro do mapa: x, y, largura, altura. */
  box: [number, number, number, number];
  path: string;
}

export const MAP_WIDTH = ${WIDTH};
export const MAP_HEIGHT = ${height};

export const BRAZIL_STATES: BrazilState[] = [
${data.map((state) => `  ${JSON.stringify(state)},`).join('\n')}
];
`,
);
console.log(`${data.length} estados, ${WIDTH}x${height}`, data.map((s) => `${s.uf}:${s.box.slice(2).join('x')}`).join(' '));
