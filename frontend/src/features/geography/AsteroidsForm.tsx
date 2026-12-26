import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getAsteroids, type Asteroid } from '../../services/asteroids';
import { useLoad } from './useLoad';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Asteroides perto da Terra',
    loading: 'Consultando a NASA…',
    unavailable: 'Não foi possível consultar os asteroides agora. Tente de novo em instantes.',
    retry: 'Tentar de novo',
    none: 'Nenhum asteroide conhecido passa perto da Terra nos próximos 30 dias.',
    count: (count: number) => (count === 1 ? '1 asteroide nos próximos 30 dias' : `${count} asteroides nos próximos 30 dias`),
    closest: 'O que passa mais perto',
    order: 'Ordem',
    soonest: 'Primeiro os que passam antes',
    nearest: 'Primeiro os mais próximos',
    largest: 'Primeiro os maiores',
    when: 'Quando (seu horário)',
    distance: 'Distância',
    moons: 'Comparada à Lua',
    timesMoon: (times: string) => `${times}× a distância da Lua`,
    size: 'Tamanho',
    noSize: 'sem dado',
    range: (min: string, max: string) => `${min} a ${max}`,
    speed: 'Velocidade',
    million: (value: number) => (value < 2 ? 'milhão de km' : 'milhões de km'),
    margin: (time: string) => `± ${time}`,
    days: (count: string) => (count === '1' ? '1 dia' : `${count} dias`),
    showAll: 'Mostrar todos',
    source: 'Dados:',
    risk: 'Lista de riscos da NASA',
    hint: 'Aparecem os asteroides já conhecidos que passam a menos de 7,5 milhões de km. "Perto" é em termos de astronomia: passar por aqui não quer dizer risco de colisão. O tamanho quase sempre é estimado pelo brilho.',
  },
  en: {
    locale: 'en-US',
    heading: 'Asteroids near Earth',
    loading: 'Looking up NASA…',
    unavailable: 'Could not look up the asteroids right now. Try again in a moment.',
    retry: 'Try again',
    none: 'No known asteroid passes near Earth in the next 30 days.',
    count: (count: number) => (count === 1 ? '1 asteroid in the next 30 days' : `${count} asteroids in the next 30 days`),
    closest: 'The closest one',
    order: 'Order',
    soonest: 'Soonest first',
    nearest: 'Closest first',
    largest: 'Largest first',
    when: 'When (your time)',
    distance: 'Distance',
    moons: 'Compared to the Moon',
    timesMoon: (times: string) => `${times}× the distance to the Moon`,
    size: 'Size',
    noSize: 'no data',
    range: (min: string, max: string) => `${min} to ${max}`,
    speed: 'Speed',
    million: () => 'million km',
    margin: (time: string) => `± ${time}`,
    days: (count: string) => (count === '1' ? '1 day' : `${count} days`),
    showAll: 'Show all',
    source: 'Data:',
    risk: 'NASA risk list',
    hint: 'Shows known asteroids that pass within 7.5 million km. "Near" is in astronomy terms: passing by does not mean a risk of impact. The size is almost always estimated from the brightness.',
  },
};

const MOON_KM = 384_400;
const FIRST_ROWS = 10;
type Order = 'soonest' | 'nearest' | 'largest';

const ORDERS: Record<Order, (a: Asteroid, b: Asteroid) => number> = {
  soonest: (a, b) => a.time.localeCompare(b.time),
  nearest: (a, b) => a.distance - b.distance,
  largest: (a, b) => (b.size?.max ?? 0) - (a.size?.max ?? 0),
};

// A lista do servidor pode ter até 6 horas: tira o que já passou.
const load = async () => {
  const now = Date.now();
  return (await getAsteroids()).filter(({ time, timeMargin }) => Date.parse(time) + timeMargin * 60_000 >= now);
};

export function AsteroidsForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const { data, failed, retry } = useLoad('asteroids', load);
  const [order, setOrder] = useState<Order>('soonest');
  const [showAll, setShowAll] = useState(false);

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const kilometers = (value: number) => (value < 1e6 ? `${number(Number(value.toPrecision(3)))} km` : `${number(value / 1e6, 1)} ${t.million(value / 1e6)}`);
  const meters = (value: number) => (value < 1000 ? `${number(Number(value.toPrecision(2)))} m` : `${number(value / 1000, 1)} km`);
  const duration = (minutes: number) => (minutes < 1440 ? `${number(minutes / 60)} h` : t.days(number(minutes / 1440)));

  const distance = ({ distance, minDistance, maxDistance }: Asteroid) =>
    // Órbita mal conhecida: a faixa diz mais que um número com falsa precisão.
    maxDistance - minDistance > distance * 0.2 ? t.range(kilometers(minDistance), kilometers(maxDistance)) : kilometers(distance);
  const when = ({ time, timeMargin }: Asteroid) =>
    new Date(time).toLocaleString(t.locale, { dateStyle: 'short', timeStyle: 'short' }) +
    (timeMargin >= 60 ? ` (${t.margin(duration(timeMargin))})` : '');
  const size = ({ size }: Asteroid) =>
    size === null ? t.noSize : size.min === size.max ? meters(size.min) : t.range(meters(size.min), meters(size.max));
  const moons = (asteroid: Asteroid) => t.timesMoon(number(asteroid.distance / MOON_KM, 1));

  const sorted = data ? [...data].sort(ORDERS[order]) : [];
  const visible = showAll ? sorted : sorted.slice(0, FIRST_ROWS);
  const closest = data ? [...data].sort(ORDERS.nearest)[0] : undefined;
  const fact = (label: string, value: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      {!data && !failed && <p role="status">{t.loading}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <button type="button" onClick={retry}>
            {t.retry}
          </button>
        </>
      )}
      {data?.length === 0 && <p role="status">{t.none}</p>}

      {closest && (
        <div className="result">
          <h4>
            {t.closest}: {closest.name}
          </h4>
          <dl className="geography-facts">
            {fact(t.when, when(closest))}
            {fact(t.distance, distance(closest))}
            {fact(t.moons, moons(closest))}
            {fact(t.size, size(closest))}
            {fact(t.speed, `${number(closest.speed * 3600)} km/h`)}
          </dl>
        </div>
      )}

      {data && data.length > 0 && (
        <div className="result">
          <h4>{t.count(data.length)}</h4>
          <label htmlFor="asteroids-order">{t.order}</label>
          <select id="asteroids-order" value={order} onChange={(event) => setOrder(event.target.value as Order)}>
            <option value="soonest">{t.soonest}</option>
            <option value="nearest">{t.nearest}</option>
            <option value="largest">{t.largest}</option>
          </select>
          <ul className="asteroid-list">
            {visible.map((asteroid) => (
              <li key={`${asteroid.id} ${asteroid.time}`}>
                <strong>
                  <a
                    href={`https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(asteroid.id)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {asteroid.name}
                  </a>
                </strong>
                <span>{when(asteroid)}</span>
                <span>
                  {distance(asteroid)} ({moons(asteroid)})
                </span>
                <span>
                  {t.size}: {size(asteroid)}
                </span>
              </li>
            ))}
          </ul>
          {visible.length < sorted.length && (
            <button type="button" onClick={() => setShowAll(true)}>
              {t.showAll}
            </button>
          )}
          <p>
            {t.source}{' '}
            <a href="https://cneos.jpl.nasa.gov/ca/" target="_blank" rel="noreferrer">
              NASA/JPL
            </a>
            {' · '}
            <a href="https://cneos.jpl.nasa.gov/sentry/" target="_blank" rel="noreferrer">
              {t.risk}
            </a>
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
