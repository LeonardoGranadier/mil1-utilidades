import { useLanguage } from '../../context/useLanguage';
import { getFocusForecasts, getRates } from '../../services/publicData';
import type { RateId } from '../../utils/rates';
import { useLoad } from '../geography/useLoad';
import './mathfinance-shared.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Selic, CDI e dólar hoje',
    labels: {
      selic: 'Selic (juros básicos)',
      cdi: 'CDI',
      savings: 'Poupança',
      inflation: 'Inflação em 12 meses (IPCA)',
      dollar: 'Dólar oficial (PTAX, venda)',
    } satisfies Record<RateId, string>,
    perYear: 'ao ano',
    perMonth: 'ao mês',
    noData: 'indisponível agora',
    focus: 'O que o mercado espera',
    selicAtEnd: (year: number) => `Selic no fim de ${year}`,
    inflationIn: (year: number) => `Inflação em ${year}`,
    survey: (date: string) => `Boletim Focus de ${date}: é a mediana das previsões, não uma garantia.`,
    loading: 'Consultando o Banco Central…',
    unavailable: 'Não foi possível consultar o Banco Central agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    hint: 'Fonte: Banco Central do Brasil. O dólar de casas de câmbio e cartões é mais caro que o oficial.',
  },
  en: {
    locale: 'en-US',
    heading: 'Brazilian rates today',
    labels: {
      selic: 'Selic (base interest rate)',
      cdi: 'CDI (interbank rate)',
      savings: 'Savings account',
      inflation: '12-month inflation (IPCA)',
      dollar: 'Official dollar rate (PTAX, sell)',
    } satisfies Record<RateId, string>,
    perYear: 'per year',
    perMonth: 'per month',
    noData: 'not available now',
    focus: 'What the market expects',
    selicAtEnd: (year: number) => `Selic at the end of ${year}`,
    inflationIn: (year: number) => `Inflation in ${year}`,
    survey: (date: string) => `Focus survey of ${date}: the median of the forecasts, not a guarantee.`,
    loading: "Looking up Brazil's Central Bank…",
    unavailable: "Could not reach Brazil's Central Bank right now. Check your connection.",
    retry: 'Try again',
    hint: 'Source: Central Bank of Brazil. Exchange offices and cards charge more than the official dollar rate.',
  },
};

const IDS: RateId[] = ['selic', 'cdi', 'savings', 'inflation', 'dollar'];
const loadRates = () => getRates();
const loadFocus = () => getFocusForecasts();

export function RatesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const rates = useLoad('rates', loadRates);
  // Complemento: se falhar, a tela segue só com as taxas.
  const focus = useLoad('focus', loadFocus);

  const percent = (value: number) => `${value.toLocaleString(t.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
  const date = (value: string, options?: Intl.DateTimeFormatOptions) =>
    new Date(`${value}T00:00Z`).toLocaleDateString(t.locale, { timeZone: 'UTC', ...options });
  const format = (id: RateId, value: number) =>
    id === 'dollar'
      ? value.toLocaleString(t.locale, { style: 'currency', currency: 'BRL', minimumFractionDigits: 4 })
      : id === 'inflation'
        ? percent(value)
        : `${percent(value)} ${id === 'savings' ? t.perMonth : t.perYear}`;

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      {!rates.data && !rates.failed && <p role="status">{t.loading}</p>}
      {rates.failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <div className="mathfinance-actions">
            <button type="button" onClick={rates.retry}>
              {t.retry}
            </button>
          </div>
        </>
      )}

      {rates.data && (
        <div className="result">
          <dl className="rates-list">
            {IDS.map((id) => {
              const rate = rates.data?.[id];
              return (
                <div key={id}>
                  <dt>
                    {t.labels[id]}
                    {rate && (
                      <small>{date(rate.date, id === 'inflation' ? { month: 'long', year: 'numeric' } : undefined)}</small>
                    )}
                  </dt>
                  <dd>{rate ? format(id, rate.value) : t.noData}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      )}

      {focus.data && focus.data.length > 0 && (
        <div className="result">
          <h4>{t.focus}</h4>
          <dl className="rates-list">
            {focus.data.map(({ indicator, year, value }) => (
              <div key={`${indicator}-${year}`}>
                <dt>{indicator === 'Selic' ? t.selicAtEnd(year) : t.inflationIn(year)}</dt>
                <dd>{percent(value)}</dd>
              </div>
            ))}
          </dl>
          <p>{t.survey(date(focus.data[0].date))}</p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
