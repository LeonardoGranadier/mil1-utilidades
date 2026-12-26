import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getRateHistory } from '../../services/publicData';
import { PERIODS, periodStart, summarize, tableRows, type Period } from '../../utils/rateHistory';
import { useLoad } from '../geography/useLoad';
import { RateChart } from './RateChart';
import './mathfinance-shared.css';
import './RateHistoryForm.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Histórico de câmbio',
    currency: 'Moeda',
    currencies: {
      USD: 'Dólar americano',
      EUR: 'Euro',
      GBP: 'Libra esterlina',
      JPY: 'Iene japonês',
      CNY: 'Yuan chinês',
      CAD: 'Dólar canadense',
      AUD: 'Dólar australiano',
      CHF: 'Franco suíço',
      MXN: 'Peso mexicano',
    },
    period: 'Período',
    periods: { '1m': '1 mês', '6m': '6 meses', '1y': '1 ano', '5y': '5 anos', '10y': '10 anos' } satisfies Record<Period, string>,
    chart: (currency: string) => `Cotação em reais: ${currency}. Use as setas para percorrer as datas.`,
    change: 'Variação no período',
    highest: 'Maior',
    lowest: 'Menor',
    table: 'Ver em tabela',
    date: 'Data',
    value: 'Valor de 1 unidade',
    loading: 'Buscando as cotações…',
    unavailable: 'Não foi possível buscar as cotações agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    hint: 'Fonte: Banco Central Europeu, pela Frankfurter, uma cotação por dia útil. Quem compra moeda paga também a margem da empresa e o IOF.',
  },
  en: {
    locale: 'en-US',
    heading: 'Exchange rate history',
    currency: 'Currency',
    currencies: {
      USD: 'US dollar',
      EUR: 'Euro',
      GBP: 'Pound sterling',
      JPY: 'Japanese yen',
      CNY: 'Chinese yuan',
      CAD: 'Canadian dollar',
      AUD: 'Australian dollar',
      CHF: 'Swiss franc',
      MXN: 'Mexican peso',
    },
    period: 'Period',
    periods: { '1m': '1 month', '6m': '6 months', '1y': '1 year', '5y': '5 years', '10y': '10 years' } satisfies Record<Period, string>,
    chart: (currency: string) => `Rate in Brazilian reais: ${currency}. Use the arrow keys to move through the dates.`,
    change: 'Change over the period',
    highest: 'Highest',
    lowest: 'Lowest',
    table: 'See as a table',
    date: 'Date',
    value: 'Value of 1 unit',
    loading: 'Getting the rates…',
    unavailable: 'Could not get the rates right now. Check your connection.',
    retry: 'Try again',
    hint: 'Source: European Central Bank, through Frankfurter, one rate per business day. Buying currency also costs the margin of the company and taxes.',
  },
};

type Currency = keyof (typeof TEXT)['pt']['currencies'];

const load = (key: string) => {
  const [currency, start] = key.split('|');
  return getRateHistory(currency, start);
};

export function RateHistoryForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [today] = useState(() => new Date());
  const [currency, setCurrency] = useState<Currency>('USD');
  const [period, setPeriod] = useState<Period>('1y');
  const key = `${currency}|${periodStart(period, today)}`;
  const { data, failed, retry } = useLoad(key, load);

  const money = (value: number) =>
    value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL', minimumFractionDigits: value < 1 ? 4 : 2, maximumFractionDigits: value < 1 ? 4 : 2 });
  const digits = data && data[0].value < 1 ? 4 : 2;
  const tick = (value: number) => value.toLocaleString(t.locale, { minimumFractionDigits: digits, maximumFractionDigits: 4 });
  const date = (value: string) =>
    new Date(`${value}T00:00Z`).toLocaleDateString(t.locale, { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
  const summary = data && summarize(data);
  const row = (label: string, value: string, detail?: string) => (
    <div>
      <dt>
        {label}
        {detail && <small>{detail}</small>}
      </dt>
      <dd>{value}</dd>
    </div>
  );

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <div className="mathfinance-row">
        <div>
          <label htmlFor="rate-currency">{t.currency}</label>
          <select id="rate-currency" value={currency} onChange={(event) => setCurrency(event.target.value as Currency)}>
            {Object.entries(t.currencies).map(([id, name]) => (
              <option key={id} value={id}>
                {name} ({id})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rate-period">{t.period}</label>
          <select id="rate-period" value={period} onChange={(event) => setPeriod(event.target.value as Period)}>
            {(Object.keys(PERIODS) as Period[]).map((id) => (
              <option key={id} value={id}>
                {t.periods[id]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!data && !failed && <p role="status">{t.loading}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <div className="mathfinance-actions">
            <button type="button" onClick={retry}>
              {t.retry}
            </button>
          </div>
        </>
      )}

      {data && summary && (
        <div className="result">
          <RateChart key={key} points={data} label={t.chart(t.currencies[currency])} formatValue={money} formatTick={tick} formatDate={date} />
          <dl className="rates-list">
            {row(
              t.change,
              `${summary.change > 0 ? '+' : ''}${summary.change.toLocaleString(t.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`,
            )}
            {row(t.highest, money(summary.highest.value), date(summary.highest.date))}
            {row(t.lowest, money(summary.lowest.value), date(summary.lowest.date))}
          </dl>
          <details>
            <summary>{t.table}</summary>
            <table className="rate-table">
              <thead>
                <tr>
                  <th>{t.date}</th>
                  <th>{t.value}</th>
                </tr>
              </thead>
              <tbody>
                {tableRows(data).map((point) => (
                  <tr key={point.date}>
                    <td>{date(point.date)}</td>
                    <td>{money(point.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
