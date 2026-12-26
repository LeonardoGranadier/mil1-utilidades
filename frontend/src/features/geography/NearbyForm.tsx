import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getNearbyArticles } from '../../services/publicData';
import type { NearbyArticle } from '../../utils/nearby';
import { BRAZIL_CITIES } from './brazilCities';
import { BRAZIL_STATES } from './brazilStates';
import { useLoad } from './useLoad';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'O que tem perto de mim',
    privacy:
      'Ao usar sua localização, ela é arredondada para cerca de 100 metros e enviada à Wikipédia para a busca. Nós não a recebemos nem guardamos. Se preferir, escolha uma cidade.',
    useMine: '📍 Usar minha localização',
    locating: 'Buscando sua localização…',
    denied: 'O navegador não liberou a localização. Você pode permitir nas configurações do site ou escolher uma cidade.',
    notFound: 'Não foi possível descobrir sua localização agora. Tente de novo ou escolha uma cidade.',
    state: 'Ou escolha um estado',
    statePlaceholder: 'Escolha um estado',
    city: 'Cidade',
    around: (place: string) => `Perto de ${place}`,
    aroundMe: 'Perto de você',
    loading: 'Consultando a Wikipédia…',
    unavailable: 'Não foi possível consultar a Wikipédia agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    none: 'Nenhum lugar com artigo na Wikipédia em um raio de 10 km.',
    showAll: 'Mostrar todos',
    hint: 'Fonte: Wikipédia. Até 50 lugares, em um raio de 10 km. A distância é em linha reta. A lista vem sem filtro: pode incluir também acontecimentos, como crimes e acidentes.',
  },
  en: {
    locale: 'en-US',
    heading: 'What is near me',
    privacy:
      'When you use your location, it is rounded to about 100 meters and sent to Wikipedia for the search. We never receive or store it. If you prefer, choose a city.',
    useMine: '📍 Use my location',
    locating: 'Getting your location…',
    denied: 'The browser did not share your location. You can allow it in the site settings or choose a city.',
    notFound: 'Could not find your location right now. Try again or choose a city.',
    state: 'Or choose a Brazilian state',
    statePlaceholder: 'Choose a state',
    city: 'City',
    around: (place: string) => `Near ${place}`,
    aroundMe: 'Near you',
    loading: 'Looking up Wikipedia…',
    unavailable: 'Could not reach Wikipedia right now. Check your connection.',
    retry: 'Try again',
    none: 'No places with a Wikipedia article within 10 km.',
    showAll: 'Show all',
    hint: 'Source: Wikipedia. Up to 50 places within 10 km. Distances are in a straight line. The list is unfiltered: it may also include events, such as crimes and accidents.',
  },
};

const FIRST_ROWS = 10;

const states = [...BRAZIL_STATES].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

interface Origin {
  latitude: number;
  longitude: number;
}

/** `key` é "pt:-23.5:-46.6". */
function loadNearby(key: string): Promise<NearbyArticle[]> {
  const [language, latitude, longitude] = key.split(':');
  return getNearbyArticles(language as 'pt' | 'en', Number(latitude), Number(longitude));
}

export function NearbyForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [stateId, setStateId] = useState<number | null>(null);
  const [cityName, setCityName] = useState('');
  const [mine, setMine] = useState<Origin | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<'denied' | 'notFound' | null>(null);
  const [showAll, setShowAll] = useState(false);
  // Descarta a localização que chega depois de a pessoa escolher uma cidade.
  const requestId = useRef(0);

  useEffect(
    () => () => {
      requestId.current += 1;
    },
    [],
  );

  const cities = stateId === null ? [] : BRAZIL_CITIES[stateId];
  const city = cities.find(([name]) => name === cityName);
  const origin: Origin | null = mine ?? (city ? { latitude: city[1], longitude: city[2] } : null);
  const nearby = useLoad(origin && `${language}:${origin.latitude}:${origin.longitude}`, loadNearby);

  function locate() {
    const id = ++requestId.current;
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError('notFound');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (id !== requestId.current) return;
        setLocating(false);
        setShowAll(false);
        setStateId(null);
        setCityName('');
        setMine({ latitude: coords.latitude, longitude: coords.longitude });
      },
      ({ code }) => {
        if (id !== requestId.current) return;
        setLocating(false);
        // 1 é PERMISSION_DENIED.
        setLocationError(code === 1 ? 'denied' : 'notFound');
      },
      // Uma posição de até 5 minutos serve; não precisa ligar o GPS.
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 300_000 },
    );
  }

  function chooseCity(nextState: number, name: string) {
    requestId.current += 1;
    setLocating(false);
    setLocationError(null);
    setMine(null);
    setShowAll(false);
    setStateId(nextState);
    setCityName(name);
  }

  const distance = (meters: number) =>
    meters < 1000
      ? `${(Math.round(meters / 10) * 10).toLocaleString(t.locale)} m`
      : `${(meters / 1000).toLocaleString(t.locale, { maximumFractionDigits: 1 })} km`;
  const articles = nearby.data ?? [];
  const visible = showAll ? articles : articles.slice(0, FIRST_ROWS);

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <p className="hint">{t.privacy}</p>
      <button type="button" className="quiz-next" disabled={locating} onClick={locate}>
        {locating ? t.locating : t.useMine}
      </button>
      {locationError && (
        <p className="error" role="alert">
          {t[locationError]}
        </p>
      )}

      <label htmlFor="nearby-state">{t.state}</label>
      <select
        id="nearby-state"
        value={stateId ?? ''}
        onChange={(event) => {
          const next = Number(event.target.value);
          chooseCity(next, BRAZIL_STATES.find(({ id }) => id === next)!.capital);
        }}
      >
        <option value="" disabled>
          {t.statePlaceholder}
        </option>
        {states.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      {stateId !== null && (
        <>
          <label htmlFor="nearby-city">{t.city}</label>
          <select id="nearby-city" value={cityName} onChange={(event) => chooseCity(stateId, event.target.value)}>
            {cities.map(([name]) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </>
      )}

      {origin && (
        <div className="result">
          <h4>{mine ? t.aroundMe : t.around(cityName)}</h4>
          {!nearby.data && !nearby.failed && <p role="status">{t.loading}</p>}
          {nearby.failed && (
            <>
              <p className="error" role="alert">
                {t.unavailable}
              </p>
              <button type="button" onClick={nearby.retry}>
                {t.retry}
              </button>
            </>
          )}
          {nearby.data && articles.length === 0 && <p>{t.none}</p>}
          {articles.length > 0 && (
            <ul className="nearby-list">
              {visible.map((article) => (
                <li key={article.id}>
                  <a href={article.url} target="_blank" rel="noreferrer">
                    {article.thumbnail ? (
                      <img src={article.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="nearby-empty" aria-hidden="true">
                        📍
                      </span>
                    )}
                    <span>
                      <strong>{article.title}</strong>
                      {article.description && <small>{article.description}</small>}
                      <small>{distance(article.distance)}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {visible.length < articles.length && (
            <button type="button" onClick={() => setShowAll(true)}>
              {t.showAll} ({articles.length})
            </button>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
