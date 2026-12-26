import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getCountryAt, getStationPosition, getStationTrack } from '../../services/publicData';
import type { StationPosition } from '../../utils/spaceStation';
import { project, trackPath } from '../../utils/worldProjection';
import { WorldMap } from './WorldMap';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Onde está a Estação Espacial?',
    over: 'Passando sobre',
    sea: 'o mar',
    altitude: 'Altitude',
    velocity: 'Velocidade',
    position: 'Latitude e longitude',
    light: 'Na estação agora é',
    day: 'dia ☀️',
    night: 'noite 🌙',
    loading: 'Procurando a estação…',
    unavailable: 'Não foi possível localizar a estação agora. Tentando de novo…',
    stale: 'Sem resposta nova. Esta é a última posição recebida. Tentando de novo…',
    pause: 'Pausar',
    resume: 'Continuar ao vivo',
    hint: 'A posição se atualiza a cada poucos segundos enquanto a página está aberta. A linha mostra a próxima volta, que leva cerca de uma hora e meia. Fonte: Where the ISS at?',
  },
  en: {
    locale: 'en-US',
    heading: 'Where is the Space Station?',
    over: 'Passing over',
    sea: 'the sea',
    altitude: 'Altitude',
    velocity: 'Speed',
    position: 'Latitude and longitude',
    light: 'On the station it is now',
    day: 'day ☀️',
    night: 'night 🌙',
    loading: 'Looking for the station…',
    unavailable: 'Could not locate the station right now. Trying again…',
    stale: 'No new answer. This is the last position received. Trying again…',
    pause: 'Pause',
    resume: 'Resume live',
    hint: 'The position updates every few seconds while the page is open. The line shows the next orbit, which takes about an hour and a half. Source: Where the ISS at?',
  },
};

const UPDATE_MS = 5_000;
// A API já levou 5 s para responder; ainda assim, um respiro entre pedidos.
const MIN_WAIT_MS = 1_000;
// O traçado envelhece: a Terra gira embaixo da órbita.
const TRACK_MS = 10 * 60_000;

interface Live {
  position: StationPosition;
  /** `undefined` quando não deu para saber. */
  country: string | null | undefined;
}

export function SpaceStationForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [live, setLive] = useState<Live | null>(null);
  const [track, setTrack] = useState<StationPosition[]>([]);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let trackTime = 0;

    // Só marca o próximo pedido depois da resposta, para nunca empilhar.
    async function update() {
      const started = Date.now();
      // Aba em segundo plano não consulta nada.
      if (!document.hidden) {
        if (Date.now() - trackTime > TRACK_MS) {
          trackTime = Date.now();
          getStationTrack().then(
            (points) => {
              if (!stopped) setTrack(points);
            },
            // Sem a linha, a posição continua útil; tenta de novo na próxima.
            () => {
              trackTime = 0;
            },
          );
        }
        try {
          const position = await getStationPosition();
          const country = await getCountryAt(position.latitude, position.longitude).catch(() => undefined);
          if (stopped) return;
          setLive({ position, country });
          setFailed(false);
        } catch {
          if (stopped) return;
          setFailed(true);
        }
      }
      timer = setTimeout(() => void update(), Math.max(MIN_WAIT_MS, UPDATE_MS - (Date.now() - started)));
    }

    void update();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [paused]);

  const number = (value: number, digits = 0) =>
    value.toLocaleString(t.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const countryName = (code: string) => new Intl.DisplayNames(t.locale, { type: 'region' }).of(code) ?? code;
  const marker = live && project(live.position);

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <WorldMap>
        {track.length > 0 && <path className="iss-track" d={trackPath(track)} />}
        {marker && (
          <g className="iss-marker" transform={`translate(${marker.x} ${marker.y})`}>
            <circle r="22" />
            <circle r="8" />
          </g>
        )}
      </WorldMap>

      {failed && (
        <p className="error" role="alert">
          {live ? t.stale : t.unavailable}
        </p>
      )}
      {!live && !failed && <p role="status">{t.loading}</p>}

      {live && (
        <div className="result">
          <dl className="geography-facts">
            {live.country !== undefined && (
              <div>
                <dt>{t.over}</dt>
                <dd>{live.country ? countryName(live.country) : t.sea}</dd>
              </div>
            )}
            <div>
              <dt>{t.altitude}</dt>
              <dd>{number(live.position.altitude)} km</dd>
            </div>
            <div>
              <dt>{t.velocity}</dt>
              <dd>{number(live.position.velocity)} km/h</dd>
            </div>
            <div>
              <dt>{t.position}</dt>
              <dd>
                {number(live.position.latitude, 1)}°, {number(live.position.longitude, 1)}°
              </dd>
            </div>
            <div>
              <dt>{t.light}</dt>
              <dd>{live.position.daylight ? t.day : t.night}</dd>
            </div>
          </dl>
          <button type="button" onClick={() => setPaused((value) => !value)}>
            {paused ? t.resume : t.pause}
          </button>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
