import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getSunlight } from '../../services/publicData';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import { EFFICIENCY, estimateSolar, PANEL_AREA, PANEL_KW } from '../../utils/solarEnergy';
import { CitySearch } from './CitySearch';
import type { FoundCity } from './cityLookup';
import { useLoad } from './useLoad';
import './geography.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Energia solar',
    city: 'Cidade',
    consumption: 'Consumo por mês, em kWh (está na conta de luz)',
    consumptionPlaceholder: 'Ex.: 300',
    price: 'Preço do kWh em R$, com impostos (opcional)',
    pricePlaceholder: 'Ex.: 0,95',
    badConsumption: 'Digite um consumo entre 1 e 100.000 kWh.',
    badPrice: 'Digite um preço entre R$ 0,01 e R$ 10.',
    chooseCity: 'Escolha uma cidade para ver a estimativa.',
    loading: 'Consultando o sol da cidade…',
    unavailable: 'Não foi possível consultar a NASA agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    panels: 'Placas',
    power: 'Potência',
    area: 'Espaço no telhado',
    average: 'Geração média por mês',
    value: 'Valor dessa energia por mês',
    sun: 'Sol médio por dia',
    monthly: 'Geração em cada mês (kWh)',
    source: 'Dados:',
    assumptions: (panel: string, area: string, losses: string) =>
      `A conta usa placas de ${panel} W com ${area} m² e perda de ${losses}% com calor, sujeira, fios e inversor.`,
    hint: 'É uma estimativa para começar a conversa, não um orçamento: sombra, inclinação e direção do telhado mudam o resultado. A economia na conta é menor que o valor da energia, porque a taxa mínima e o uso da rede continuam sendo cobrados. A NASA recebe só as coordenadas da cidade.',
  },
  en: {
    locale: 'en-US',
    heading: 'Solar energy',
    city: 'City',
    consumption: 'Monthly use in kWh (shown on your power bill)',
    consumptionPlaceholder: 'E.g. 300',
    price: 'Price per kWh in R$, with taxes (optional)',
    pricePlaceholder: 'E.g. 0.95',
    badConsumption: 'Enter a monthly use between 1 and 100,000 kWh.',
    badPrice: 'Enter a price between R$ 0.01 and R$ 10.',
    chooseCity: 'Choose a city to see the estimate.',
    loading: 'Looking up the sunlight in the city…',
    unavailable: 'Could not reach NASA right now. Check your connection.',
    retry: 'Try again',
    panels: 'Panels',
    power: 'Power',
    area: 'Roof space',
    average: 'Average output per month',
    value: 'Value of that energy per month',
    sun: 'Average sunlight per day',
    monthly: 'Output in each month (kWh)',
    source: 'Data:',
    assumptions: (panel: string, area: string, losses: string) =>
      `Assumes ${panel} W panels of ${area} m² and a ${losses}% loss to heat, dirt, wiring and the inverter.`,
    hint: 'This is a rough estimate, not a quote: shade and the tilt and direction of the roof change the result. The bill drops by less than the value of the energy, because the minimum fee and the use of the grid are still charged. NASA only receives the coordinates of the city.',
  },
};

const load = (point: string) => {
  const [latitude, longitude] = point.split(',').map(Number);
  return getSunlight(latitude, longitude);
};

export function SolarEnergyForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [city, setCity] = useState<FoundCity | null>(null);
  const [consumptionText, setConsumptionText] = useState('');
  const [priceText, setPriceText] = useState('');
  const { data, failed, retry } = useLoad(city && `${city.latitude},${city.longitude}`, load);

  const consumption = parseNumberInput(consumptionText);
  const price = parseNumberInput(priceText);
  const validConsumption = consumption >= 1 && consumption <= 100_000;
  const hasPrice = priceText.trim() !== '';
  const validPrice = price >= 0.01 && price <= 10;
  const estimate = data && validConsumption ? estimateSolar(data, consumption) : null;
  const highest = estimate ? Math.max(...estimate.monthly) : 1;

  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const month = (index: number) =>
    new Date(Date.UTC(2026, index, 1)).toLocaleDateString(t.locale, { timeZone: 'UTC', month: 'short' }).replace('.', '');
  const fact = (label: string, value: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>
      <CitySearch id="solar-city" label={t.city} onSelect={setCity} />

      <label htmlFor="solar-consumption">{t.consumption}</label>
      <input
        id="solar-consumption"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder={t.consumptionPlaceholder}
        value={consumptionText}
        onChange={(event) => setConsumptionText(event.target.value)}
      />
      {consumptionText.trim() !== '' && !validConsumption && (
        <p className="error" role="alert">
          {t.badConsumption}
        </p>
      )}

      <label htmlFor="solar-price">{t.price}</label>
      <input
        id="solar-price"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder={t.pricePlaceholder}
        value={priceText}
        onChange={(event) => setPriceText(event.target.value)}
      />
      {hasPrice && !validPrice && (
        <p className="error" role="alert">
          {t.badPrice}
        </p>
      )}

      {!city && validConsumption && <p role="status">{t.chooseCity}</p>}
      {city && !data && !failed && <p role="status">{t.loading}</p>}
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

      {city && data && (
        <div className="result">
          <h4>
            {city.name} ({city.uf})
          </h4>
          <dl className="geography-facts">
            {estimate && (
              <>
                {fact(t.panels, number(estimate.panels))}
                {fact(t.power, `${number(estimate.power, 1)} kWp`)}
                {fact(t.area, `${number(estimate.area)} m²`)}
                {fact(t.average, `${number(estimate.average)} kWh`)}
                {hasPrice &&
                  validPrice &&
                  fact(t.value, (estimate.average * price).toLocaleString(t.locale, { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }))}
              </>
            )}
            {fact(t.sun, `${number(data.reduce((total, value) => total + value, 0) / 12, 1)} kWh/m²`)}
          </dl>

          {estimate && (
            <>
              <h5>{t.monthly}</h5>
              <dl className="solar-months">
                {estimate.monthly.map((value, index) => (
                  <div key={index}>
                    <dt>{month(index)}</dt>
                    <dd>
                      <span className="solar-bar" style={{ width: `calc((100% - 5em) * ${value / highest})` }} aria-hidden="true" />
                      <span>{number(value)}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p>{t.assumptions(number(PANEL_KW * 1000), number(PANEL_AREA, 1), number((1 - EFFICIENCY) * 100))}</p>
            </>
          )}
          <p>
            {t.source}{' '}
            <a href="https://power.larc.nasa.gov/" target="_blank" rel="noreferrer">
              NASA POWER
            </a>{' '}
            (2001–2025)
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
