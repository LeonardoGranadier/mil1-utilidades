import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { compareFuels, type FuelComparison, parseFuelPrice } from '../../utils/fuelComparison';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import './mathfinance-shared.css';

const TEXT = {
  pt: {
    heading: 'Álcool ou gasolina',
    ethanolPrice: 'Preço do álcool (R$/litro)',
    gasolinePrice: 'Preço da gasolina (R$/litro)',
    ethanolKm: 'Consumo com álcool (km/l, opcional)',
    gasolineKm: 'Consumo com gasolina (km/l, opcional)',
    calculate: 'Calcular',
    priceError: 'Preencha os dois preços com valores maiores que zero.',
    consumptionError: 'Preencha os dois consumos com valores maiores que zero, ou deixe os dois em branco.',
    best: { ethanol: 'Abasteça com álcool', gasoline: 'Abasteça com gasolina', tie: 'Tanto faz: o custo é igual' },
    ratio: 'O álcool custa',
    ofGasoline: 'do preço da gasolina',
    maxPrice: 'O álcool compensa custando menos de',
    cost: 'Custo por km',
    ethanol: 'álcool',
    gasoline: 'gasolina',
    rule: 'Cálculo pela regra dos 70%, que é uma média. Informe o consumo do seu carro para um resultado mais preciso.',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Ethanol or gasoline',
    ethanolPrice: 'Ethanol price (R$/liter)',
    gasolinePrice: 'Gasoline price (R$/liter)',
    ethanolKm: 'Ethanol mileage (km/l, optional)',
    gasolineKm: 'Gasoline mileage (km/l, optional)',
    calculate: 'Calculate',
    priceError: 'Enter both prices, greater than zero.',
    consumptionError: 'Enter both mileages, greater than zero, or leave both blank.',
    best: { ethanol: 'Fill up with ethanol', gasoline: 'Fill up with gasoline', tie: 'Either one: the cost is the same' },
    ratio: 'Ethanol costs',
    ofGasoline: 'of the gasoline price',
    maxPrice: 'Ethanol pays off below',
    cost: 'Cost per km',
    ethanol: 'ethanol',
    gasoline: 'gasoline',
    rule: "Based on the 70% rule, which is an average. Enter your car's mileage for a more accurate result.",
    hint: 'Runs entirely in your browser — nothing is sent to our servers.',
  },
};

type Field = 'ethanolPrice' | 'gasolinePrice' | 'ethanolKm' | 'gasolineKm';

export function FuelComparisonForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [values, setValues] = useState<Record<Field, string>>({ ethanolPrice: '', gasolinePrice: '', ethanolKm: '', gasolineKm: '' });
  const [result, setResult] = useState<FuelComparison | null>(null);
  const [error, setError] = useState<'priceError' | 'consumptionError' | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const fail = (kind: 'priceError' | 'consumptionError') => {
      setResult(null);
      setError(kind);
    };
    const ethanolPrice = parseFuelPrice(values.ethanolPrice);
    const gasolinePrice = parseFuelPrice(values.gasolinePrice);
    // `!(x > 0)` também pega NaN.
    if (!(ethanolPrice > 0) || !(gasolinePrice > 0)) return fail('priceError');

    let consumption = null;
    if (values.ethanolKm.trim() !== '' || values.gasolineKm.trim() !== '') {
      const ethanol = parseNumberInput(values.ethanolKm);
      const gasoline = parseNumberInput(values.gasolineKm);
      if (!(ethanol > 0) || !(gasoline > 0)) return fail('consumptionError');
      consumption = { ethanol, gasoline };
    }
    setError(null);
    setResult(compareFuels(ethanolPrice, gasolinePrice, consumption));
  }

  const locale = language === 'pt' ? 'pt-BR' : 'en-US';
  const currency = (value: number) => value.toLocaleString(locale, { style: 'currency', currency: 'BRL' });
  // Três casas: por km a diferença costuma ser de poucos centavos.
  const costPerKm = (value: number) => value.toLocaleString(locale, { style: 'currency', currency: 'BRL', maximumFractionDigits: 3 });
  const percent = (value: number) => value.toLocaleString(locale, { style: 'percent', maximumFractionDigits: 1 });

  const field = (name: Field) => (
    <div>
      <label htmlFor={`fuel-${name}`}>{t[name]}</label>
      <input
        id={`fuel-${name}`}
        type="text"
        inputMode="decimal"
        value={values[name]}
        onChange={(event) => {
          setValues((current) => ({ ...current, [name]: event.target.value }));
          setResult(null);
          setError(null);
        }}
      />
    </div>
  );

  return (
    <section className="mathfinance-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <div className="mathfinance-row">
          {field('ethanolPrice')}
          {field('gasolinePrice')}
        </div>
        <div className="mathfinance-row">
          {field('ethanolKm')}
          {field('gasolineKm')}
        </div>
        <div className="mathfinance-actions">
          <button type="submit">{t.calculate}</button>
        </div>
      </form>

      {error && (
        <p className="error" role="alert">
          {t[error]}
        </p>
      )}

      {result && (
        <div className="result">
          <p>
            <strong>{t.best[result.best]}</strong>
          </p>
          <p>
            {t.ratio} {percent(result.priceRatio)} {t.ofGasoline}.
          </p>
          <p>
            {t.maxPrice} {currency(result.maxEthanolPrice)} ({percent(result.breakEvenRatio)}).
          </p>
          {result.costPerKm ? (
            <p>
              {t.cost}: {t.ethanol} {costPerKm(result.costPerKm.ethanol)}, {t.gasoline} {costPerKm(result.costPerKm.gasoline)}.
            </p>
          ) : (
            <p>{t.rule}</p>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
