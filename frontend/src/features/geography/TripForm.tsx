import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { parseFuelPrice } from '../../utils/fuelComparison';
import { distanceBetween } from '../../utils/nearby';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import { calculateTrip, estimateRoadKm } from '../../utils/trip';
import { CitySearch } from './CitySearch';
import type { FoundCity } from './cityLookup';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Distância e custo de viagem',
    from: 'Cidade de partida',
    to: 'Cidade de chegada',
    straight: (km: string) => `${km} km em linha reta`,
    km: 'Km de estrada (só a ida)',
    estimated: 'Estimativa: 20% a mais que a linha reta. Se puder, troque pelo valor do seu aplicativo de mapas.',
    consumption: 'Consumo do carro (km/l)',
    price: 'Preço do combustível (R$/litro)',
    tolls: 'Pedágios na ida (R$, opcional)',
    people: 'Pessoas para dividir',
    speed: 'Velocidade média (km/h)',
    roundTrip: 'Ida e volta',
    invalid: (label: string) => `Confira o campo "${label}".`,
    total: 'Custo total',
    perPerson: 'Por pessoa',
    distance: 'Distância',
    time: 'Tempo dirigindo',
    fuel: 'Combustível',
    fuelCost: 'Gasto com combustível',
    tollsTotal: 'Pedágios',
    liters: 'litros',
    fill: 'Preencha o consumo e o preço do combustível para ver o custo.',
    hint: 'O tempo não conta paradas nem trânsito. O cálculo é feito no seu navegador: nada é enviado.',
  },
  en: {
    locale: 'en-US',
    heading: 'Distance and trip cost',
    from: 'From (city)',
    to: 'To (city)',
    straight: (km: string) => `${km} km in a straight line`,
    km: 'Road km (one way)',
    estimated: 'Estimate: 20% more than the straight line. If you can, replace it with the value from your maps app.',
    consumption: 'Car mileage (km/l)',
    price: 'Fuel price (R$/liter)',
    tolls: 'Tolls one way (R$, optional)',
    people: 'People sharing the cost',
    speed: 'Average speed (km/h)',
    roundTrip: 'Round trip',
    invalid: (label: string) => `Check the "${label}" field.`,
    total: 'Total cost',
    perPerson: 'Per person',
    distance: 'Distance',
    time: 'Driving time',
    fuel: 'Fuel',
    fuelCost: 'Fuel cost',
    tollsTotal: 'Tolls',
    liters: 'liters',
    fill: 'Fill in the mileage and the fuel price to see the cost.',
    hint: 'Driving time leaves out stops and traffic. The calculation runs in your browser: nothing is sent.',
  },
};

type Field = 'consumption' | 'price' | 'tolls' | 'people' | 'speed';

export function TripForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [from, setFrom] = useState<FoundCity | null>(null);
  const [to, setTo] = useState<FoundCity | null>(null);
  // `null`: vale a estimativa das cidades escolhidas.
  const [typedKm, setTypedKm] = useState<string | null>(null);
  const [values, setValues] = useState<Record<Field, string>>({ consumption: '', price: '', tolls: '', people: '1', speed: '70' });
  const [roundTrip, setRoundTrip] = useState(false);

  const straight = from && to ? distanceBetween(from, to) : null;
  const km = typedKm ?? (straight ? String(estimateRoadKm(straight)) : '');

  function chooseCity(set: (city: FoundCity) => void, city: FoundCity) {
    set(city);
    // Os km digitados eram de outra viagem.
    setTypedKm(null);
  }

  const optional = (text: string, parse: (text: string) => number) => (text.trim() === '' ? null : parse(text));
  const roadKm = optional(km, parseNumberInput);
  const consumption = optional(values.consumption, parseNumberInput);
  const price = optional(values.price, parseFuelPrice);
  const tolls = optional(values.tolls, parseNumberInput) ?? 0;
  const people = parseNumberInput(values.people);
  const speed = parseNumberInput(values.speed);

  // `!(x > 0)` também pega NaN.
  const invalid =
    roadKm === null
      ? null
      : !(roadKm > 0)
        ? t.km
        : consumption !== null && !(consumption > 0)
          ? t.consumption
          : price !== null && !(price > 0)
            ? t.price
            : !(tolls >= 0)
              ? t.tolls
              : !(Number.isInteger(people) && people > 0)
                ? t.people
                : !(speed > 0)
                  ? t.speed
                  : null;
  const trip =
    roadKm === null || invalid ? null : calculateTrip({ roadKm, roundTrip, speed, consumption, price, tolls, people });

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const reais = (value: number) => value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL' });
  const time = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${number(Math.floor(minutes / 60))} h ${minutes % 60} min`);

  const field = (name: Field) => (
    <div>
      <label htmlFor={`trip-${name}`}>{t[name]}</label>
      <input
        id={`trip-${name}`}
        type="text"
        inputMode={name === 'people' ? 'numeric' : 'decimal'}
        value={values[name]}
        onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
      />
    </div>
  );
  const fact = (label: string, value: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <CitySearch id="trip-from" label={t.from} onSelect={(city) => chooseCity(setFrom, city)} />
      <CitySearch id="trip-to" label={t.to} onSelect={(city) => chooseCity(setTo, city)} />
      {straight !== null && from && to && (
        <p className="trip-straight" role="status">
          {from.name} → {to.name}: <strong>{t.straight(number(straight / 1000))}</strong>
        </p>
      )}

      <label htmlFor="trip-km">{t.km}</label>
      <input id="trip-km" type="text" inputMode="decimal" value={km} onChange={(event) => setTypedKm(event.target.value)} />
      {typedKm === null && km !== '' && <p className="hint">{t.estimated}</p>}

      <div className="trip-fields">
        {field('consumption')}
        {field('price')}
        {field('tolls')}
        {field('people')}
        {field('speed')}
      </div>
      <label className="trip-check">
        <input type="checkbox" checked={roundTrip} onChange={(event) => setRoundTrip(event.target.checked)} />
        {t.roundTrip}
      </label>

      {invalid && (
        <p className="error" role="alert">
          {t.invalid(invalid)}
        </p>
      )}

      {trip && (
        <div className="result">
          <dl className="geography-facts">
            {trip.total !== null && fact(t.total, reais(trip.total))}
            {trip.perPerson !== null && people > 1 && fact(t.perPerson, reais(trip.perPerson))}
            {fact(t.distance, `${number(trip.km)} km`)}
            {fact(t.time, time(trip.minutes))}
            {trip.liters !== null && fact(t.fuel, `${number(trip.liters, 1)} ${t.liters}`)}
            {trip.fuelCost !== null && trip.tolls > 0 && fact(t.fuelCost, reais(trip.fuelCost))}
            {trip.tolls > 0 && fact(t.tollsTotal, reais(trip.tolls))}
          </dl>
          {trip.total === null && <p>{t.fill}</p>}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
