// Gera src/features/geography/countries.ts (dados fixos dos 193 países da
// ONU, do IBGE) e public/flags/*.webp (Flagcdn, domínio público) — ADR-103.
// Rodar à mão, quando um país mudar de nome, capital ou bandeira:
//   node scripts/build-countries.mjs
import { mkdir, writeFile } from 'node:fs/promises';

// O IBGE traz nomes oficiais, grafias de Portugal e alguns enganos.
const PT_NAMES = { KP: 'Coreia do Norte', KR: 'Coreia do Sul', RU: 'Rússia', US: 'Estados Unidos' };
const EN_NAMES = {
  BN: 'Brunei', CG: 'Republic of the Congo', GB: 'United Kingdom', KP: 'North Korea', KR: 'South Korea', LA: 'Laos',
  MD: 'Moldova', RU: 'Russia', SY: 'Syria', TZ: 'Tanzania', US: 'United States', VN: 'Vietnam',
};
const PT_CAPITALS = {
  BI: 'Gitega', HR: 'Zagreb', IE: 'Dublin', IN: 'Nova Délhi', KW: 'Cidade do Kuwait', MC: 'Mônaco', PW: 'Ngerulmud', RU: 'Moscou',
  US: 'Washington, D.C.',
};
// Só as capitais que mudam de grafia em inglês.
const EN_CAPITALS = {
  AD: 'Andorra la Vella', AF: 'Kabul', AM: 'Yerevan', AT: 'Vienna', AU: 'Canberra', AZ: 'Baku', BD: 'Dhaka',
  BE: 'Brussels', BF: 'Ouagadougou', BG: 'Sofia', BJ: 'Porto-Novo', BT: 'Thimphu', BZ: 'Belmopan', CH: 'Bern',
  CI: 'Yamoussoukro', CM: 'Yaoundé', CN: 'Beijing', CR: 'San José', CY: 'Nicosia', CZ: 'Prague', DE: 'Berlin',
  DJ: 'Djibouti', DK: 'Copenhagen', DO: 'Santo Domingo', DZ: 'Algiers', EE: 'Tallinn', ES: 'Madrid', ET: 'Addis Ababa',
  FI: 'Helsinki', FM: 'Palikir', GB: 'London', GH: 'Accra', GN: 'Conakry', GR: 'Athens', GT: 'Guatemala City',
  HT: 'Port-au-Prince', HU: 'Budapest', ID: 'Jakarta', IN: 'New Delhi', IQ: 'Baghdad', IR: 'Tehran', IS: 'Reykjavik',
  IT: 'Rome', JO: 'Amman', JP: 'Tokyo', KE: 'Nairobi', KG: 'Bishkek', KI: 'Tarawa', KR: 'Seoul', KW: 'Kuwait City',
  LB: 'Beirut', LK: 'Sri Jayawardenepura Kotte', LR: 'Monrovia', LT: 'Vilnius', LU: 'Luxembourg', LY: 'Tripoli',
  MC: 'Monaco', MD: 'Chisinau', ML: 'Bamako', MM: 'Naypyidaw', MN: 'Ulaanbaatar', MR: 'Nouakchott', MT: 'Valletta',
  MW: 'Lilongwe', MX: 'Mexico City', NA: 'Windhoek', NE: 'Niamey', NI: 'Managua', NL: 'Amsterdam', NP: 'Kathmandu',
  NR: 'Yaren', OM: 'Muscat', PA: 'Panama City', PG: 'Port Moresby', PK: 'Islamabad', PL: 'Warsaw', PT: 'Lisbon',
  PW: 'Ngerulmud', PY: 'Asunción', RO: 'Bucharest', RS: 'Belgrade', RU: 'Moscow', SA: 'Riyadh', SC: 'Victoria',
  SD: 'Khartoum', SE: 'Stockholm', SG: 'Singapore', SI: 'Ljubljana', SN: 'Dakar', SO: 'Mogadishu', SV: 'San Salvador',
  SY: 'Damascus', TD: "N'Djamena", TJ: 'Dushanbe', TL: 'Dili', TM: 'Ashgabat', TN: 'Tunis', TR: 'Ankara',
  UA: 'Kyiv', UY: 'Montevideo', UZ: 'Tashkent', VN: 'Hanoi', VU: 'Port Vila', YE: "Sana'a", ZA: 'Pretoria',
  ZM: 'Lusaka',
};
// Moedas que já mudaram e o IBGE ainda lista (visto em 2026-12-26).
const CURRENCIES = { BG: ['EUR'], CU: ['CUP'], HR: ['EUR'], SL: ['SLE'], SV: ['USD'], ZW: ['ZWG'] };
const CONTINENTS = { 2: 'africa', 9: 'oceania', 19: 'america', 142: 'asia', 150: 'europe' };

// Os nomes são gravados prontos: o Chrome não conhece todos os idiomas (na
// África do Sul, mostrava "nr", "ss" e "ve"), e o Node, sim.
const ZWG = { pt: 'Ouro do Zimbábue (ZiG)', en: 'Zimbabwe Gold (ZiG)' };
const displayNames = (codes, type) => Object.fromEntries(
  [['pt', 'pt-BR'], ['en', 'en-US']].map(([key, locale]) => {
    const display = new Intl.DisplayNames(locale, { type });
    return [key, codes.map((code) => {
      const name = code === 'ZWG' ? ZWG[key] : display.of(code);
      if (!name || name === code) throw new Error(`Sem nome para ${code}`);
      return name;
    })];
  }),
);

const response = await fetch('https://servicodados.ibge.gov.br/api/v1/paises');
if (!response.ok) throw new Error(`IBGE ${response.status}`);
const clean = (text) => text.replace(/\s*\(.*\)/, '').trim();

const countries = (await response.json()).map((raw) => {
  const code = raw.id['ISO-3166-1-ALPHA-2'];
  const capital = PT_CAPITALS[code] ?? clean(raw.governo.capital.nome);
  const continent = CONTINENTS[raw.localizacao.regiao.id.M49];
  const area = Number(raw.area.total.replace(',', '.'));
  if (!continent || !capital || !(area > 0)) throw new Error(`Dado faltando: ${code}`);
  return {
    code,
    name: { pt: PT_NAMES[code] ?? raw.nome.abreviado, en: EN_NAMES[code] ?? raw.nome['abreviado-EN'] },
    capital: { pt: capital, en: EN_CAPITALS[code] ?? capital },
    continent,
    area,
    languages: displayNames(raw.linguas.map(({ id }) => (/^[a-z]{2}$/.test(id['ISO-639-1']) ? id['ISO-639-1'] : id['ISO-639-2'])), 'language'),
    currencies: displayNames(CURRENCIES[code] ?? raw['unidades-monetarias'].map(({ id }) => id['ISO-4217-ALPHA']), 'currency'),
  };
}).sort((a, b) => a.name.pt.localeCompare(b.name.pt, 'pt-BR'));

const flags = new URL('../public/flags/', import.meta.url);
await mkdir(flags, { recursive: true });
let bytes = 0;
for (let i = 0; i < countries.length; i += 10) {
  await Promise.all(countries.slice(i, i + 10).map(async ({ code }) => {
    const flag = await fetch(`https://flagcdn.com/w320/${code.toLowerCase()}.webp`);
    const content = Buffer.from(await flag.arrayBuffer());
    if (!flag.ok || content.toString('latin1', 8, 12) !== 'WEBP') throw new Error(`Bandeira ${code}: ${flag.status}`);
    bytes += content.length;
    await writeFile(new URL(`${code.toLowerCase()}.webp`, flags), content);
  }));
}

await writeFile(new URL('../src/features/geography/countries.ts', import.meta.url), `// Gerado por scripts/build-countries.mjs — não editar à mão. Fonte: IBGE.
export type Continent = 'africa' | 'america' | 'asia' | 'europe' | 'oceania';

export interface Country {
  /** ISO 3166-1 de duas letras. */
  code: string;
  name: { pt: string; en: string };
  capital: { pt: string; en: string };
  continent: Continent;
  /** km² */
  area: number;
  languages: { pt: string[]; en: string[] };
  currencies: { pt: string[]; en: string[] };
}

export const COUNTRIES: Country[] = [
${countries.map((country) => `  ${JSON.stringify(country)},`).join('\n')}
];
`);
console.log(`${countries.length} países, bandeiras: ${Math.round(bytes / 1024)} KB`);
