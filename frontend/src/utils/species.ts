import { BRAZIL_STATES } from '../features/geography/brazilStates';

/** Lugar "Brasil" no iNaturalist: com ele, vêm os nomes usados aqui. */
export const BRAZIL_PLACE = 6878;

export type SpeciesGroup = 'mammal' | 'bird' | 'reptile' | 'amphibian' | 'fish' | 'insect' | 'arachnid' | 'mollusk' | 'plant' | 'fungus' | 'animal' | 'other';

const GROUPS: Record<string, SpeciesGroup> = {
  Mammalia: 'mammal',
  Aves: 'bird',
  Reptilia: 'reptile',
  Amphibia: 'amphibian',
  Actinopterygii: 'fish',
  Insecta: 'insect',
  Arachnida: 'arachnid',
  Mollusca: 'mollusk',
  Plantae: 'plant',
  Fungi: 'fungus',
  Animalia: 'animal',
};

export interface FoundSpecies {
  id: number;
  /** Nome popular no idioma pedido. */
  common: string | null;
  scientific: string;
  /** Em inglês: "species", "genus", "family"… */
  rank: string;
  group: SpeciesGroup;
  /** O nome que a busca encontrou, quando é outro. */
  matched: string | null;
}

export interface SpeciesPhoto {
  id: number;
  url: string;
  author: string;
  /** Ex.: "CC BY-NC 4.0" */
  license: string;
  licenseUrl: string;
}

export interface Species extends FoundSpecies {
  extinct: boolean;
  /** Fotos do mundo todo enviadas ao iNaturalist. */
  observations: number;
  summary: string;
  photos: SpeciesPhoto[];
  /** Do reino à família ou ao gênero. */
  ancestors: { id: number; rank: string; scientific: string; common: string | null }[];
}

interface RawTaxon {
  id?: number;
  name?: string;
  rank?: string;
  preferred_common_name?: string | null;
  matched_term?: string;
  iconic_taxon_name?: string | null;
  observations_count?: number;
  extinct?: boolean;
  wikipedia_summary?: string | null;
  ancestors?: RawTaxon[];
  taxon_photos?: { photo?: { id?: number; license_code?: string | null; attribution?: string; attribution_name?: string | null; medium_url?: string } }[];
}

const LICENSES: Record<string, [name: string, url: string]> = {
  cc0: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
  'cc-by': ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  'cc-by-sa': ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  // As duas abaixo só valem enquanto o site não tiver anúncio nem assinatura.
  'cc-by-nc': ['CC BY-NC 4.0', 'https://creativecommons.org/licenses/by-nc/4.0/'],
  'cc-by-nc-sa': ['CC BY-NC-SA 4.0', 'https://creativecommons.org/licenses/by-nc-sa/4.0/'],
};
const PHOTO_HOSTS = /^https:\/\/(inaturalist-open-data\.s3\.amazonaws\.com|static\.inaturalist\.org)\//;
const MAX_PHOTOS = 6;

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-‑\s]+/g, ' ')
    .trim()
    .toLowerCase();

function toFound(raw: RawTaxon): FoundSpecies | null {
  if (typeof raw.id !== 'number' || !raw.name) return null;
  const common = raw.preferred_common_name || null;
  const matched = raw.matched_term && ![common, raw.name].some((name) => name && plain(name) === plain(raw.matched_term!)) ? raw.matched_term : null;
  return { id: raw.id, common, scientific: raw.name, rank: raw.rank ?? '', group: GROUPS[raw.iconic_taxon_name ?? ''] ?? 'other', matched };
}

function resultsOf(raw: unknown): RawTaxon[] {
  const results = (raw as { results?: RawTaxon[] } | null)?.results;
  if (!Array.isArray(results)) throw new Error('Unexpected iNaturalist response');
  return results;
}

/** Nome igual primeiro, depois o que começa igual e, no empate, a espécie mais
 * vista: na ordem original, "gato" traz um peixe na frente. */
export function parseSpeciesList(raw: unknown, query: string): FoundSpecies[] {
  const wanted = plain(query);
  const score = ({ preferred_common_name: common, matched_term: matched, name }: RawTaxon) => {
    const [first, second] = [plain(common ?? ''), plain(matched ?? '')];
    if (first === wanted || plain(name ?? '') === wanted) return 3;
    if (second !== wanted) return first.startsWith(`${wanted} `) ? 1 : 0;
    return first.startsWith(`${wanted} `) ? 3 : 2;
  };
  return resultsOf(raw)
    .map((item) => ({ item, score: score(item) }))
    .sort((a, b) => b.score - a.score || (b.item.observations_count ?? 0) - (a.item.observations_count ?? 0))
    .flatMap(({ item }) => toFound(item) ?? [])
    .slice(0, 12);
}

const SHOWN_RANKS = ['kingdom', 'phylum', 'class', 'order', 'family', 'genus'];

export function parseSpecies(raw: unknown): Species {
  const [taxon] = resultsOf(raw);
  const found = taxon && toFound(taxon);
  if (!found) throw new Error('Unexpected iNaturalist response');
  const html = taxon.wikipedia_summary;
  return {
    ...found,
    extinct: taxon.extinct === true,
    observations: taxon.observations_count ?? 0,
    summary: html ? (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '').trim() : '',
    photos: (taxon.taxon_photos ?? [])
      .flatMap(({ photo }) => {
        const license = LICENSES[photo?.license_code ?? ''];
        if (!license || !photo?.id || !PHOTO_HOSTS.test(photo.medium_url ?? '')) return [];
        const author = photo.attribution_name?.trim() || /^\(c\) (.+?), (?:some|no) rights/.exec(photo.attribution ?? '')?.[1];
        // Sem autor não há como dar o crédito que a licença pede.
        if (!author && photo.license_code !== 'cc0') return [];
        return [{ id: photo.id, url: photo.medium_url!, author: author ?? 'iNaturalist', license: license[0], licenseUrl: license[1] }];
      })
      .slice(0, MAX_PHOTOS),
    ancestors: (taxon.ancestors ?? []).flatMap((item) => {
      const parent = toFound(item);
      return parent && SHOWN_RANKS.includes(parent.rank) ? [parent] : [];
    }),
  };
}

/** Categorias da Lista Vermelha da IUCN. */
export const THREAT_LEVELS = ['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC', 'DD'] as const;
export type ThreatLevel = (typeof THREAT_LEVELS)[number];

export interface SpeciesRange {
  /** Número da espécie no GBIF, para o mapa. */
  key: number;
  records: number;
  /** Siglas dos países, dos com mais registros para os com menos. */
  countries: string[];
  /** Estados do Brasil, na mesma ordem. */
  states: string[];
  /** `null` quando a IUCN não avaliou. */
  threat: ThreatLevel | null;
}

/** `null` se o GBIF não conhece exatamente esse nome. */
export function parseMatch(raw: unknown): number | null {
  const { usageKey, acceptedUsageKey, matchType } = (raw ?? {}) as { usageKey?: number; acceptedUsageKey?: number; matchType?: string };
  return matchType === 'EXACT' ? (acceptedUsageKey ?? usageKey ?? null) : null;
}

export function parseThreat(raw: unknown): ThreatLevel | null {
  const code = (raw as { code?: string } | null)?.code;
  return THREAT_LEVELS.find((level) => level === code) ?? null;
}

export function parseFacet(raw: unknown): { count: number; names: string[] } {
  const { count, facets } = (raw ?? {}) as { count?: number; facets?: { counts?: { name: string }[] }[] };
  if (typeof count !== 'number') throw new Error('Unexpected GBIF response');
  return { count, names: (facets?.[0]?.counts ?? []).map(({ name }) => name) };
}

// A ordem é a do GADM, a base de divisas do GBIF, conferida em 2026-12-26:
// quase alfabética, mas com Mato Grosso do Sul antes de Mato Grosso.
const GADM_STATES = 'AC AL AP AM BA CE DF ES GO MA MS MT MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');

/** "BRA.11_1" → "Mato Grosso do Sul"; `null` para lugares de outros países. */
export function stateFromGadm(id: string): string | null {
  const position = /^BRA\.(\d+)_\d+$/.exec(id)?.[1];
  const uf = position && GADM_STATES[Number(position) - 1];
  return BRAZIL_STATES.find((state) => state.uf === uf)?.name ?? null;
}
