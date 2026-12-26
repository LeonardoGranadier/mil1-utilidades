import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getEarthquakes, type EarthquakeFeed } from '../../services/publicData';
import { translatePlace, type Earthquake } from '../../utils/earthquakes';
import { project } from '../../utils/worldProjection';
import { WorldMap } from './WorldMap';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Terremotos no mundo',
    period: 'Período',
    day: 'Últimas 24 horas (magnitude 2,5 ou mais)',
    week: 'Últimos 7 dias (magnitude 4,5 ou mais)',
    order: 'Ordem',
    recent: 'Mais recentes primeiro',
    strongest: 'Mais fortes primeiro',
    refresh: 'Atualizar',
    loading: 'Consultando o USGS…',
    unavailable: 'Não foi possível consultar o USGS agora. Verifique sua internet e tente de novo.',
    count: (count: number) => (count === 1 ? '1 terremoto' : `${count} terremotos`),
    none: 'Nenhum terremoto registrado nesse período.',
    magnitude: 'Magnitude',
    place: 'Lugar',
    time: 'Quando (seu horário)',
    depth: 'Profundidade',
    noData: 'sem dado',
    unknownPlace: 'Lugar não informado',
    details: 'Ver no site do USGS',
    showAll: 'Mostrar todos',
    hint: 'Fonte: USGS, o serviço geológico dos Estados Unidos. Toque em um círculo ou em um lugar da lista para ver os detalhes. Os dados podem ser revisados, e esta página não é um sistema de alerta: em uma emergência, siga a Defesa Civil.',
  },
  en: {
    locale: 'en-US',
    heading: 'Earthquakes around the world',
    period: 'Period',
    day: 'Last 24 hours (magnitude 2.5 or more)',
    week: 'Last 7 days (magnitude 4.5 or more)',
    order: 'Order',
    recent: 'Most recent first',
    strongest: 'Strongest first',
    refresh: 'Refresh',
    loading: 'Looking up USGS…',
    unavailable: 'Could not reach USGS right now. Check your connection and try again.',
    count: (count: number) => (count === 1 ? '1 earthquake' : `${count} earthquakes`),
    none: 'No earthquakes recorded in that period.',
    magnitude: 'Magnitude',
    place: 'Place',
    time: 'When (your time)',
    depth: 'Depth',
    noData: 'no data',
    unknownPlace: 'Place not given',
    details: 'See on the USGS website',
    showAll: 'Show all',
    hint: 'Source: USGS, the United States Geological Survey. Tap a circle or a place on the list to see the details. The data may be revised, and this page is not a warning system: in an emergency, follow your local civil defense.',
  },
};

const FIRST_ROWS = 10;

// Distância máxima do toque, nas unidades do mapa (1000 de largura).
const PICK_DISTANCE = 45;

export function EarthquakesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [feed, setFeed] = useState<EarthquakeFeed>('2.5_day');
  const [order, setOrder] = useState<'recent' | 'strongest'>('recent');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // `data: null` é falha. A chave diz de qual pedido é a resposta: enquanto
  // não for a do pedido atual, a tela está carregando.
  const [answer, setAnswer] = useState<{ key: string; data: Earthquake[] | null } | null>(null);
  const key = `${feed}:${attempt}`;
  const details = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stopped = false;
    getEarthquakes(feed).then(
      (data) => {
        if (!stopped) setAnswer({ key, data });
      },
      () => {
        if (!stopped) setAnswer({ key, data: null });
      },
    );
    return () => {
      stopped = true;
    };
  }, [feed, key]);

  // Quem escolhe na lista está abaixo dos detalhes e não os veria.
  useEffect(() => {
    if (selectedId) details.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId]);

  function request(next: EarthquakeFeed) {
    setFeed(next);
    setAttempt((value) => value + 1);
    setSelectedId(null);
    setShowAll(false);
  }

  const phase = answer?.key !== key ? 'loading' : answer.data ? 'result' : 'error';
  const data = (phase === 'result' && answer?.data) || [];
  const sorted = order === 'recent' ? data : [...data].sort((a, b) => b.magnitude - a.magnitude);
  const visible = showAll ? sorted : sorted.slice(0, FIRST_ROWS);
  const selected = data.find(({ id }) => id === selectedId);
  // Os fracos por cima, para um forte não esconder os vizinhos; o escolhido por último.
  const drawn = [...data].sort((a, b) => Number(a === selected) - Number(b === selected) || b.magnitude - a.magnitude);

  // No celular os círculos são menores que um dedo: vale o mais próximo.
  function pick(x: number, y: number) {
    const [nearest] = data
      .map((quake) => ({ id: quake.id, distance: Math.hypot(project(quake).x - x, project(quake).y - y) }))
      .sort((a, b) => a.distance - b.distance);
    if (nearest && nearest.distance <= PICK_DISTANCE) setSelectedId(nearest.id);
  }

  const magnitude = (value: number) => value.toLocaleString(t.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const place = (value: string) => (language === 'pt' ? translatePlace(value) : value) || t.unknownPlace;
  const time = (value: number) => new Date(value).toLocaleString(t.locale, { dateStyle: 'short', timeStyle: 'short' });

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="earthquakes-period">{t.period}</label>
      <select
        id="earthquakes-period"
        value={feed}
        onChange={(event) => request(event.target.value as EarthquakeFeed)}
      >
        <option value="2.5_day">{t.day}</option>
        <option value="4.5_week">{t.week}</option>
      </select>

      <WorldMap onPick={pick}>
        {drawn.map((quake) => {
          const { x, y } = project(quake);
          return (
            <circle
              key={quake.id}
              className={quake === selected ? 'quake selected' : 'quake'}
              cx={x}
              cy={y}
              // Escala só visual: a energia real cresce muito mais rápido.
              r={5 + 1.7 ** quake.magnitude}
            />
          );
        })}
      </WorldMap>

      {selected && (
        <div className="result" role="status" ref={details}>
          <h4>{place(selected.place)}</h4>
          <dl className="geography-facts">
            <div>
              <dt>{t.magnitude}</dt>
              <dd>{magnitude(selected.magnitude)}</dd>
            </div>
            <div>
              <dt>{t.time}</dt>
              <dd>{time(selected.time)}</dd>
            </div>
            <div>
              <dt>{t.depth}</dt>
              <dd>
                {selected.depth === null
                  ? t.noData
                  : `${selected.depth.toLocaleString(t.locale, { maximumFractionDigits: 0 })} km`}
              </dd>
            </div>
          </dl>
          <a href={selected.url} target="_blank" rel="noreferrer">
            {t.details}
          </a>
        </div>
      )}

      {phase === 'loading' && <p role="status">{t.loading}</p>}
      {phase === 'error' && (
        <p className="error" role="alert">
          {t.unavailable}
        </p>
      )}

      {phase === 'result' && (
        <div className="result">
          <h4>{t.count(data.length)}</h4>
          {data.length === 0 ? (
            <p>{t.none}</p>
          ) : (
            <>
              <label htmlFor="earthquakes-order">{t.order}</label>
              <select
                id="earthquakes-order"
                value={order}
                onChange={(event) => setOrder(event.target.value as 'recent' | 'strongest')}
              >
                <option value="recent">{t.recent}</option>
                <option value="strongest">{t.strongest}</option>
              </select>
              <ul className="quake-list">
                {visible.map((quake) => (
                  <li key={quake.id}>
                    <button type="button" aria-pressed={quake === selected} onClick={() => setSelectedId(quake.id)}>
                      <strong>{magnitude(quake.magnitude)}</strong>
                      <span>
                        {place(quake.place)}
                        <small>{time(quake.time)}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {visible.length < data.length && (
                <button type="button" onClick={() => setShowAll(true)}>
                  {t.showAll}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {phase !== 'loading' && (
        <button type="button" className="quiz-next" onClick={() => request(feed)}>
          {t.refresh}
        </button>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
