import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getElevation } from '../../services/publicData';
import { parseCoordinates } from '../../utils/coordinates';
import { boilingPointAt, pressureAt } from '../../utils/elevation';
import { CitySearch } from './CitySearch';
import type { FoundCity } from './cityLookup';
import { useLoad } from './useLoad';
import './geography.css';

type Mode = 'city' | 'point';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Altitude de um lugar',
    mode: 'Procurar por',
    modes: { city: 'Cidade do Brasil', point: 'Coordenadas, em qualquer lugar do mundo' } satisfies Record<Mode, string>,
    city: 'Cidade',
    point: 'Latitude e longitude',
    submit: 'Consultar',
    invalid: 'Não entendi essa coordenada. Digite a latitude e depois a longitude, como -22.7395, -45.5914.',
    loading: 'Consultando a altitude…',
    unavailable: 'Não foi possível consultar a altitude agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    altitude: 'Altitude',
    below: (meters: string) => `${meters} m abaixo do nível do mar`,
    pressure: 'Pressão do ar',
    ofSea: (percent: string) => `${percent}% da pressão ao nível do mar`,
    boiling: 'A água ferve a',
    sea: 'Zero também é a resposta para pontos no mar.',
    map: 'Ver no OpenStreetMap',
    source: 'Altitude:',
    hint: 'A altitude é a média de um quadrado de uns 90 metros, então picos e penhascos saem mais baixos: o Everest aparece com cerca de 8.720 m, e não 8.849 m. Na busca por cidade, vale o ponto central dela. Pressão e fervura são calculadas para um dia comum. O Open-Meteo recebe só as coordenadas.',
  },
  en: {
    locale: 'en-US',
    heading: 'Elevation of a place',
    mode: 'Search by',
    modes: { city: 'City in Brazil', point: 'Coordinates, anywhere in the world' } satisfies Record<Mode, string>,
    city: 'City',
    point: 'Latitude and longitude',
    submit: 'Look up',
    invalid: 'Could not read these coordinates. Enter latitude, then longitude, like -22.7395, -45.5914.',
    loading: 'Looking up the elevation…',
    unavailable: 'Could not look up the elevation right now. Check your connection.',
    retry: 'Try again',
    altitude: 'Elevation',
    below: (meters: string) => `${meters} m below sea level`,
    pressure: 'Air pressure',
    ofSea: (percent: string) => `${percent}% of the pressure at sea level`,
    boiling: 'Water boils at',
    sea: 'Zero is also the answer for points at sea.',
    map: 'See on OpenStreetMap',
    source: 'Elevation:',
    hint: 'The elevation is the average of a square of about 90 meters, so peaks and cliffs come out lower: Everest shows about 8,720 m instead of 8,849 m. For a city, it is the elevation of its central point. Pressure and boiling point are calculated for a normal day. Open-Meteo only receives the coordinates.',
  },
};

const load = (point: string) => {
  const [latitude, longitude] = point.split(',').map(Number);
  return getElevation(latitude, longitude);
};

export function ElevationForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [mode, setMode] = useState<Mode>('city');
  const [city, setCity] = useState<FoundCity | null>(null);
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState('');

  const typed = submitted ? parseCoordinates(submitted) : null;
  const place = mode === 'city' ? city : typed;
  const { data, failed, retry } = useLoad(place && `${place.latitude.toFixed(5)},${place.longitude.toFixed(5)}`, load);

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const fact = (label: string, value: string, detail?: string) => (
    <div>
      <dt>{label}</dt>
      <dd>
        {value}
        {detail && <small>{detail}</small>}
      </dd>
    </div>
  );

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="elevation-mode">{t.mode}</label>
      <select
        id="elevation-mode"
        value={mode}
        onChange={(event) => {
          setMode(event.target.value as Mode);
          setCity(null);
          setSubmitted('');
        }}
      >
        {(Object.keys(t.modes) as Mode[]).map((id) => (
          <option key={id} value={id}>
            {t.modes[id]}
          </option>
        ))}
      </select>

      {mode === 'city' ? (
        <CitySearch id="elevation-city" label={t.city} onSelect={setCity} />
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(text.trim());
          }}
        >
          <label htmlFor="elevation-point">{t.point}</label>
          <input
            id="elevation-point"
            type="text"
            autoComplete="off"
            required
            placeholder="-22.7395, -45.5914"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setSubmitted('');
            }}
          />
          <button type="submit">{t.submit}</button>
        </form>
      )}

      {mode === 'point' && submitted && !typed && (
        <p className="error" role="alert">
          {t.invalid}
        </p>
      )}
      {place && data === null && !failed && <p role="status">{t.loading}</p>}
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

      {place && data !== null && (
        <div className="result">
          <h4>{mode === 'city' && city ? `${city.name} (${city.uf})` : `${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)}`}</h4>
          <dl className="geography-facts">
            {fact(t.altitude, data < 0 ? t.below(number(-data)) : `${number(data)} m`)}
            {fact(t.pressure, `${number(pressureAt(data))} hPa`, t.ofSea(number((pressureAt(data) / pressureAt(0)) * 100)))}
            {fact(t.boiling, `${number(boilingPointAt(data), 1)} °C`)}
          </dl>
          {data === 0 && <p>{t.sea}</p>}
          <p>
            <a
              href={`https://www.openstreetmap.org/?mlat=${place.latitude}&mlon=${place.longitude}#map=13/${place.latitude}/${place.longitude}`}
              target="_blank"
              rel="noreferrer"
            >
              {t.map}
            </a>
          </p>
          <p>
            {t.source}{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>{' '}
            (Copernicus DEM)
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
