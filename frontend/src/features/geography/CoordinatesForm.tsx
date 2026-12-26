import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { formatDdm, formatDms, fromUtm, parseCoordinates, toUtm } from '../../utils/coordinates';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import './geography.css';

const TEXT = {
  pt: {
    heading: 'Conversor de coordenadas',
    format: 'Formato de entrada',
    degrees: 'Latitude e longitude',
    utm: 'UTM',
    coordinates: 'Coordenada',
    invalid: 'Não entendi essa coordenada. Digite a latitude e depois a longitude, como -25.4284, -49.2733 ou 25°25\'42"S 49°16\'24"W.',
    zone: 'Fuso (1 a 60)',
    hemisphere: 'Hemisfério',
    south: 'Sul',
    north: 'Norte',
    easting: 'Leste, E (metros)',
    northing: 'Norte, N (metros)',
    invalidUtm: 'Esses números não formam um ponto UTM válido. Confira o fuso, o hemisfério e os metros.',
    decimal: 'Decimal',
    dms: 'Graus, minutos e segundos',
    ddm: 'Graus e minutos decimais',
    noUtm: 'não se aplica perto dos polos',
    zoneShort: 'fuso',
    map: 'Ver no OpenStreetMap',
    hint: 'Sistema WGS84, o do GPS, que na prática equivale ao SIRGAS 2000. A conversão é feita no seu navegador.',
  },
  en: {
    heading: 'Coordinate converter',
    format: 'Input format',
    degrees: 'Latitude and longitude',
    utm: 'UTM',
    coordinates: 'Coordinates',
    invalid: 'Could not read these coordinates. Enter latitude, then longitude, like -25.4284, -49.2733 or 25°25\'42"S 49°16\'24"W.',
    zone: 'Zone (1 to 60)',
    hemisphere: 'Hemisphere',
    south: 'South',
    north: 'North',
    easting: 'Easting, E (meters)',
    northing: 'Northing, N (meters)',
    invalidUtm: 'These numbers do not make a valid UTM point. Check the zone, the hemisphere and the meters.',
    decimal: 'Decimal',
    dms: 'Degrees, minutes and seconds',
    ddm: 'Degrees and decimal minutes',
    noUtm: 'not used near the poles',
    zoneShort: 'zone',
    map: 'See on OpenStreetMap',
    hint: 'WGS84 datum, the one used by GPS. The conversion runs in your browser.',
  },
};

export function CoordinatesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [mode, setMode] = useState<'degrees' | 'utm'>('degrees');
  const [text, setText] = useState('');
  const [zone, setZone] = useState('');
  const [north, setNorth] = useState(false);
  const [easting, setEasting] = useState('');
  const [northing, setNorthing] = useState('');

  const filled = mode === 'degrees' ? text.trim() !== '' : [zone, easting, northing].every((value) => value.trim() !== '');
  const point = !filled
    ? null
    : mode === 'degrees'
      ? parseCoordinates(text)
      : fromUtm({
          zone: parseNumberInput(zone),
          north,
          easting: parseNumberInput(easting),
          northing: parseNumberInput(northing),
        });

  const rows: [label: string, value: string][] = [];
  if (point) {
    const utm = toUtm(point);
    rows.push(
      // Ponto decimal nos dois idiomas: é o que os aplicativos de mapa aceitam.
      [t.decimal, `${point.latitude.toFixed(6)}, ${point.longitude.toFixed(6)}`],
      [t.dms, formatDms(point)],
      [t.ddm, formatDdm(point)],
      [
        'UTM',
        utm
          ? `${t.zoneShort} ${utm.zone}${utm.band} (${utm.north ? t.north : t.south}), E\u00a0${Math.round(utm.easting)}\u00a0m, N\u00a0${Math.round(utm.northing)}\u00a0m`
          : t.noUtm,
      ],
    );
  }

  const field = (id: string, label: string, value: string, set: (value: string) => void) => (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" inputMode="decimal" value={value} onChange={(event) => set(event.target.value)} />
    </div>
  );

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <label htmlFor="coordinates-format">{t.format}</label>
      <select id="coordinates-format" value={mode} onChange={(event) => setMode(event.target.value as 'degrees' | 'utm')}>
        <option value="degrees">{t.degrees}</option>
        <option value="utm">{t.utm}</option>
      </select>

      {mode === 'degrees' ? (
        <>
          <label htmlFor="coordinates-text">{t.coordinates}</label>
          <input
            id="coordinates-text"
            type="text"
            autoComplete="off"
            placeholder="-25.4284, -49.2733"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </>
      ) : (
        <div className="trip-fields">
          {field('coordinates-zone', t.zone, zone, setZone)}
          <div>
            <label htmlFor="coordinates-hemisphere">{t.hemisphere}</label>
            <select
              id="coordinates-hemisphere"
              value={north ? 'north' : 'south'}
              onChange={(event) => setNorth(event.target.value === 'north')}
            >
              <option value="south">{t.south}</option>
              <option value="north">{t.north}</option>
            </select>
          </div>
          {field('coordinates-easting', t.easting, easting, setEasting)}
          {field('coordinates-northing', t.northing, northing, setNorthing)}
        </div>
      )}

      {filled && !point && (
        <p className="error" role="alert">
          {mode === 'degrees' ? t.invalid : t.invalidUtm}
        </p>
      )}
      {point && (
        <div className="result">
          <dl className="coordinates-list">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <ShareButton text={rows.map(([label, value]) => `${label}: ${value}`).join('\n')} title={t.heading} />
          <p>
            <a
              href={`https://www.openstreetmap.org/?mlat=${point.latitude.toFixed(6)}&mlon=${point.longitude.toFixed(6)}#map=15/${point.latitude.toFixed(6)}/${point.longitude.toFixed(6)}`}
              target="_blank"
              rel="noreferrer"
            >
              {t.map}
            </a>
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
