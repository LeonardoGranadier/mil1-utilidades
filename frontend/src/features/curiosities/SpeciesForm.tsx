import { useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getSpecies, getSpeciesRange, searchSpecies } from '../../services/publicData';
import type { FoundSpecies, Species, SpeciesGroup, SpeciesRange, ThreatLevel } from '../../utils/species';
import { Facts } from '../devtools/LookupForm';
import { COUNTRIES } from '../geography/countries';
import { useLoad } from '../geography/useLoad';
import { WorldMap } from '../geography/WorldMap';
import '../devtools/devtools-shared.css';
import '../devtools/LookupForm.css';
import './species.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Enciclopédia de animais e plantas',
    label: 'Nome popular ou científico',
    placeholder: 'Ex.: capivara, ipê-amarelo ou Panthera onca',
    submit: 'Procurar',
    invalid: 'Digite pelo menos 2 letras do nome.',
    searching: 'Procurando…',
    loading: 'Abrindo a página da espécie…',
    unavailable: 'Não foi possível consultar agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    none: 'Nada encontrado. Confira a escrita ou tente um nome mais geral, como "jararaca".',
    choose: 'Escolha um resultado:',
    also: (name: string) => `também chamado de ${name}`,
    back: '← Voltar aos resultados',
    ranks: {
      kingdom: 'Reino', phylum: 'Filo', class: 'Classe', order: 'Ordem', family: 'Família', genus: 'Gênero', species: 'Espécie',
      subspecies: 'Subespécie', variety: 'Variedade', hybrid: 'Híbrido', subfamily: 'Subfamília', superfamily: 'Superfamília', tribe: 'Tribo',
      subgenus: 'Subgênero', section: 'Seção', complex: 'Grupo de espécies', suborder: 'Subordem', infraorder: 'Infraordem', superorder: 'Superordem',
      subclass: 'Subclasse', subphylum: 'Subfilo', form: 'Forma',
    } as Record<string, string>,
    photo: (name: string, index: number) => `${name}, foto ${index}`,
    noPhotos: 'Nenhuma foto desta espécie tem licença que permita mostrar aqui.',
    morePhotos: 'Ver mais fotos no iNaturalist',
    extinct: 'Extinto',
    threat: 'Risco de extinção',
    threatSource: 'no mundo, segundo a IUCN',
    threats: {
      EX: 'Extinta', EW: 'Extinta na natureza', CR: 'Criticamente em perigo', EN: 'Em perigo', VU: 'Vulnerável', NT: 'Quase ameaçada',
      LC: 'Pouco preocupante', DD: 'Dados insuficientes',
    } satisfies Record<ThreatLevel, string>,
    notAssessed: 'Não avaliada',
    observations: 'Observações no iNaturalist',
    records: 'Registros no GBIF',
    summarySource: 'Texto da Wikipédia',
    readMore: 'Ler o artigo',
    where: 'Onde já foi registrada',
    whereLoading: 'Montando o mapa…',
    whereFailed: 'Não foi possível consultar o mapa agora.',
    whereNone: 'Não há registros com lugar conhecido.',
    legend: 'Amarelo: poucos registros. Vermelho: muitos.',
    countries: 'Países com mais registros:',
    states: 'No Brasil:',
    noStates: 'No Brasil: nenhum registro.',
    classification: 'Classificação',
    sources: 'Fontes:',
    hint: 'O mapa mostra onde alguém registrou a espécie, o que inclui zoológicos, jardins e museus; um lugar sem registro não quer dizer que ela não viva ali. Não use esta página para decidir se uma planta ou um cogumelo é comestível, nem para tratar picada: nesse caso, procure atendimento. O nome digitado vai para o iNaturalist, e o nome científico, para o GBIF.',
  },
  en: {
    locale: 'en-US',
    heading: 'Encyclopedia of animals and plants',
    label: 'Common or scientific name',
    placeholder: 'E.g. capybara, golden trumpet tree or Panthera onca',
    submit: 'Search',
    invalid: 'Type at least 2 letters of the name.',
    searching: 'Searching…',
    loading: 'Opening the species page…',
    unavailable: 'Could not look it up right now. Check your connection.',
    retry: 'Try again',
    none: 'Nothing found. Check the spelling or try a more general name, such as "viper".',
    choose: 'Choose a result:',
    also: (name: string) => `also called ${name}`,
    back: '← Back to the results',
    ranks: {} as Record<string, string>,
    photo: (name: string, index: number) => `${name}, photo ${index}`,
    noPhotos: 'No photo of this species has a license that allows showing it here.',
    morePhotos: 'See more photos on iNaturalist',
    extinct: 'Extinct',
    threat: 'Extinction risk',
    threatSource: 'worldwide, according to the IUCN',
    threats: {
      EX: 'Extinct', EW: 'Extinct in the wild', CR: 'Critically endangered', EN: 'Endangered', VU: 'Vulnerable', NT: 'Near threatened',
      LC: 'Least concern', DD: 'Data deficient',
    } satisfies Record<ThreatLevel, string>,
    notAssessed: 'Not assessed',
    observations: 'Observations on iNaturalist',
    records: 'Records on GBIF',
    summarySource: 'Text from Wikipedia',
    readMore: 'Read the article',
    where: 'Where it has been recorded',
    whereLoading: 'Building the map…',
    whereFailed: 'Could not load the map right now.',
    whereNone: 'There are no records with a known place.',
    legend: 'Yellow: few records. Red: many.',
    countries: 'Countries with most records:',
    states: 'In Brazil:',
    noStates: 'In Brazil: no records.',
    classification: 'Classification',
    sources: 'Sources:',
    hint: 'The map shows where someone recorded the species, including zoos, gardens and museums; a place with no record does not mean it does not live there. Do not use this page to decide whether a plant or mushroom is edible, or to treat a bite: in that case, seek medical care. The name you type is sent to iNaturalist, and the scientific name to GBIF.',
  },
};

const ICONS: Record<SpeciesGroup, string> = {
  mammal: '🐾', bird: '🐦', reptile: '🦎', amphibian: '🐸', fish: '🐟', insect: '🦋', arachnid: '🕷️', mollusk: '🐚', plant: '🌿', fungus: '🍄', animal: '🐾', other: '🔬',
};

type Language = 'pt' | 'en';
const keyed = (language: Language, rest: string | number) => `${language}:${rest}`;
const split = (key: string) => [key.slice(0, 2) as Language, key.slice(3)] as const;

const loadList = (key: string) => {
  const [language, query] = split(key);
  return searchSpecies(query, language);
};
const loadSpecies = (key: string) => {
  const [language, id] = split(key);
  return getSpecies(Number(id), language);
};
const loadRange = async (key: string) => {
  const [scientific, rank, kingdom] = key.split('|');
  return (await getSpeciesRange(scientific, rank, kingdom)) ?? ('unknown' as const);
};

/** Metade oeste e metade leste do mundo. */
const SIDES = [0, 1];
const mapTile = (key: number, side: number) =>
  `https://api.gbif.org/v2/map/occurrence/density/0/${side}/0@1x.png?srs=EPSG:4326&taxonKey=${key}&bin=square&squareSize=64&style=classic-noborder.poly`;

function Failure({ onRetry, text }: { onRetry: () => void; text: string }) {
  const { language } = useLanguage();
  return (
    <>
      <p className="error" role="alert">
        {text}
      </p>
      <div className="devtools-actions">
        <button type="button" onClick={onRetry}>
          {TEXT[language].retry}
        </button>
      </div>
    </>
  );
}

function Range({ range }: { range: SpeciesRange }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  // Sem registro em metade do mundo, o GBIF responde 204, sem figura.
  const [empty, setEmpty] = useState<number[]>([]);
  if (range.countries.length === 0) return <p>{t.whereNone}</p>;
  const names = new Intl.DisplayNames(t.locale, { type: 'region' });
  const country = (code: string) => COUNTRIES.find((item) => item.code === code)?.name[language] ?? names.of(code) ?? code;
  return (
    <>
      {empty.length < SIDES.length ? (
        <>
          <WorldMap>
            {SIDES.filter((side) => !empty.includes(side)).map((side) => (
              <image
                key={side}
                href={mapTile(range.key, side)}
                x={side * 500}
                y="0"
                width="500"
                height="500"
                onError={() => setEmpty((sides) => [...sides, side])}
              />
            ))}
          </WorldMap>
          <p>
            <small>{t.legend}</small>
          </p>
        </>
      ) : (
        <p>{t.whereFailed}</p>
      )}
      <p>
        <strong>{t.countries}</strong> {range.countries.slice(0, 8).map(country).join(', ')}.
      </p>
      <p>{range.states.length > 0 ? <><strong>{t.states}</strong> {range.states.join(', ')}.</> : t.noStates}</p>
    </>
  );
}

function Details({ species, onOpen }: { species: Species; onOpen: (id: number) => void }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const kingdom = species.rank === 'kingdom' ? '' : (species.ancestors.find(({ rank }) => rank === 'kingdom')?.scientific ?? '');
  const { data: range, failed, retry } = useLoad(`${species.scientific}|${species.rank}|${kingdom}`, loadRange);
  const [broken, setBroken] = useState<number[]>([]);

  const name = species.common ?? species.scientific;
  const number = (value: number) => value.toLocaleString(t.locale);
  const rank = (value: string) => t.ranks[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
  const photos = species.photos.filter(({ id }) => !broken.includes(id));
  const known = range && range !== 'unknown' ? range : null;
  const page = `https://www.inaturalist.org/taxa/${species.id}`;
  const wikipedia = `https://${language}.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(species.scientific)}`;

  return (
    <article>
      <h4 className="species-name">
        {ICONS[species.group]} {name}
      </h4>
      <p>
        <i lang="la">{species.scientific}</i> ({rank(species.rank).toLowerCase()})
      </p>

      {photos.length === 0 ? (
        <p>{t.noPhotos}</p>
      ) : (
        <ul className="species-photos">
          {photos.map((photo, index) => (
            <li key={photo.id}>
              <a href={`https://www.inaturalist.org/photos/${photo.id}`} target="_blank" rel="noreferrer">
                <img
                  src={photo.url}
                  alt={t.photo(name, index + 1)}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setBroken((ids) => [...ids, photo.id])}
                />
              </a>
              <small>
                {photo.license === 'CC0' ? '' : '© '}
                {photo.author},{' '}
                <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
                  {photo.license}
                </a>
              </small>
            </li>
          ))}
        </ul>
      )}
      <p>
        <a href={`${page}/browse_photos`} target="_blank" rel="noreferrer">
          {t.morePhotos}
        </a>
      </p>

      {species.summary && (
        <>
          <p className="species-summary">{species.summary}</p>
          <p>
            <small>
              {t.summarySource} (
              <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
                CC BY-SA 4.0
              </a>
              ).{' '}
              <a href={wikipedia} target="_blank" rel="noreferrer">
                {t.readMore}
              </a>
            </small>
          </p>
        </>
      )}

      <Facts
        items={[
          [
            t.threat,
            species.extinct ? t.extinct : known && species.rank === 'species' ? (known.threat ? t.threats[known.threat] : t.notAssessed) : null,
            species.extinct ? undefined : t.threatSource,
          ],
          [t.observations, number(species.observations)],
          [t.records, known && number(known.records)],
        ]}
      />

      <h5>{t.where}</h5>
      {!range && !failed && <p role="status">{t.whereLoading}</p>}
      {failed && <Failure onRetry={retry} text={t.whereFailed} />}
      {range === 'unknown' && <p>{t.whereNone}</p>}
      {known && <Range range={known} />}

      {species.ancestors.length > 0 && (
        <>
          <h5>{t.classification}</h5>
          <ul className="species-tree">
            {species.ancestors.map((item) => (
              <li key={item.id}>
                <span>{rank(item.rank)}</span>
                <button type="button" onClick={() => onOpen(item.id)}>
                  {item.common ?? item.scientific}
                  {item.common && <small lang="la">{item.scientific}</small>}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <p>
        {t.sources}{' '}
        <a href={page} target="_blank" rel="noreferrer">
          iNaturalist
        </a>
        {known && (
          <>
            {', '}
            <a href={`https://www.gbif.org/species/${known.key}`} target="_blank" rel="noreferrer">
              GBIF
            </a>
          </>
        )}
      </p>
    </article>
  );
}

export function SpeciesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  const [query, setQuery] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const list = useLoad(query && keyed(language, query), loadList);
  // Um só resultado abre direto.
  const chosen = openId ?? (list.data?.length === 1 ? list.data[0].id : null);
  const species = useLoad(chosen === null ? null : keyed(language, chosen), loadSpecies);

  function open(id: number | null) {
    setOpenId(id);
    top.current?.scrollIntoView?.({ block: 'start' });
  }

  const describe = ({ scientific, rank, matched }: FoundSpecies) => (
    <small>
      <i lang="la">{scientific}</i>
      {rank !== 'species' && `, ${(t.ranks[rank] ?? rank).toLowerCase()}`}
      {matched && `, ${t.also(matched)}`}
    </small>
  );

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const wanted = text.trim().replace(/\s+/g, ' ');
          setWrong(wanted.length < 2);
          setQuery(wanted.length < 2 ? null : wanted);
          setOpenId(null);
        }}
      >
        <label htmlFor="species-query">{t.label}</label>
        <input
          id="species-query"
          type="text"
          autoComplete="off"
          maxLength={100}
          placeholder={t.placeholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <div className="devtools-actions">
          <button type="submit">{t.submit}</button>
        </div>
      </form>

      {wrong && (
        <p className="error" role="alert">
          {t.invalid}
        </p>
      )}
      {query && !list.data && !list.failed && <p role="status">{t.searching}</p>}
      {list.failed && <Failure onRetry={list.retry} text={t.unavailable} />}
      {list.data?.length === 0 && <p role="status">{t.none}</p>}

      <div className="lookup-result species-result" ref={top}>
        {chosen === null && list.data && list.data.length > 0 && (
          <>
            <p>{t.choose}</p>
            <ul className="species-list">
              {list.data.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => open(item.id)}>
                    <span aria-hidden="true">{ICONS[item.group]}</span>
                    <span>
                      {item.common ?? item.scientific}
                      {describe(item)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {openId !== null && (
          <button type="button" className="species-back" onClick={() => open(null)}>
            {t.back}
          </button>
        )}
        {chosen !== null && !species.data && !species.failed && <p role="status">{t.loading}</p>}
        {species.failed && <Failure onRetry={species.retry} text={t.unavailable} />}
        {species.data && <Details key={species.data.id} species={species.data} onOpen={open} />}
      </div>

      <p className="hint">{t.hint}</p>
    </section>
  );
}
