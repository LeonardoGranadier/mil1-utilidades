// Gera src/features/geography/brazilCities.ts com a coordenada da sede de cada
// município (ADR-106). Rodar à mão, se um município for criado ou renomeado:
//   node scripts/build-cities.mjs
// Coordenadas, fusos e DDD: github.com/kelvins/municipios-brasileiros (MIT,
// Copyright (c) 2016 Kelvin S. do Prado). Nomes atuais: IBGE. O centroide do
// IBGE não serve: em Altamira, fica a centenas de km da cidade.
import { writeFile } from 'node:fs/promises';

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return JSON.parse((await response.text()).replace(/^\uFEFF/, ''));
}

const [places, names] = await Promise.all([
  getJson('https://raw.githubusercontent.com/kelvins/municipios-brasileiros/main/json/municipios.json'),
  getJson('https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado'),
]);
const byId = new Map(places.map((place) => [place.codigo_ibge, place]));
const OFFSETS = { 'America/Noronha': -2, 'America/Sao_Paulo': -3, 'America/Porto_Velho': -4, 'America/Rio_Branco': -5 };

const states = {};
for (const row of names) {
  const place = byId.get(row['municipio-id']);
  const offset = OFFSETS[place?.fuso_horario];
  const inBrazil = place && place.latitude > -34 && place.latitude < 6 && place.longitude > -74 && place.longitude < -32;
  if (!offset || !inBrazil || !(place.ddd >= 11 && place.ddd <= 99)) throw new Error(`Cidade sem coordenada, fuso ou DDD: ${row['municipio-nome']}`);
  (states[row['UF-id']] ??= []).push([row['municipio-nome'], +place.latitude.toFixed(2), +place.longitude.toFixed(2), offset, row['municipio-id'], place.ddd]);
}
const lines = Object.entries(states).map(([id, cities]) => {
  if (new Set(cities.map(([name]) => name)).size !== cities.length) throw new Error(`Nome repetido no estado ${id}`);
  cities.sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
  return `  ${id}: ${JSON.stringify(cities)},`;
});

await writeFile(new URL('../src/features/geography/brazilCities.ts', import.meta.url), `// Gerado por scripts/build-cities.mjs — não editar à mão. Coordenadas, fusos e DDD:
// github.com/kelvins/municipios-brasileiros (MIT, Copyright (c) 2016 Kelvin S.
// do Prado). Nomes: IBGE.
/** Nome, latitude, longitude, fuso em horas de UTC, código do IBGE e DDD. */
export type BrazilCity = [name: string, latitude: number, longitude: number, utcOffset: number, id: number, ddd: number];

/** Cidades de cada estado, pelo código do IBGE, em ordem alfabética. */
export const BRAZIL_CITIES: Record<number, BrazilCity[]> = {
${lines.join('\n')}
};
`);
console.log(`${names.length} cidades em ${lines.length} estados`);
