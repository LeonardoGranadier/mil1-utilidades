import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { parseNumberInput } from '../../utils/normalizeNumberInput';
import { generateRandomNumbers, type RandomNumberError } from '../../utils/randomNumberGenerator';
import './RandomNumberForm.css';

const TEXT = {
  pt: {
    heading: 'Gerador de números aleatórios',
    min: 'Mínimo',
    max: 'Máximo',
    quantity: 'Quantidade',
    decimals: 'Casas decimais',
    unique: 'Não repetir números',
    submit: 'Gerar',
    errors: {
      range: 'Digite números válidos no mínimo e no máximo.',
      order: 'O valor mínimo não pode ser maior que o máximo.',
      quantity: 'A quantidade deve ser um número inteiro entre 1 e 1000.',
      decimals: 'As casas decimais devem ser um número inteiro entre 0 e 10.',
      none: 'Não há nenhum número com essa quantidade de casas decimais entre o mínimo e o máximo.',
      few: 'O intervalo não tem números suficientes para essa quantidade sem repetir.',
    } satisfies Record<RandomNumberError, string>,
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Random number generator',
    min: 'Minimum',
    max: 'Maximum',
    quantity: 'Quantity',
    decimals: 'Decimal places',
    unique: 'Do not repeat numbers',
    submit: 'Generate',
    errors: {
      range: 'Enter valid numbers for the minimum and the maximum.',
      order: 'The minimum cannot be greater than the maximum.',
      quantity: 'The quantity must be a whole number from 1 to 1000.',
      decimals: 'The decimal places must be a whole number from 0 to 10.',
      none: 'There is no number with that many decimal places between the minimum and the maximum.',
      few: 'The range does not have enough numbers for that quantity without repeating.',
    } satisfies Record<RandomNumberError, string>,
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function RandomNumberForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [quantity, setQuantity] = useState('5');
  const [unique, setUnique] = useState(false);
  const [decimals, setDecimals] = useState('0');
  const [numbers, setNumbers] = useState<number[] | null>(null);
  const [error, setError] = useState('');

  function handleGenerate() {
    const result = generateRandomNumbers({
      min: parseNumberInput(min),
      max: parseNumberInput(max),
      quantity: parseNumberInput(quantity),
      unique,
      decimals: parseNumberInput(decimals),
    });
    if (result.ok) {
      setError('');
      setNumbers(result.numbers);
    } else {
      setError(t.errors[result.error]);
      setNumbers(null);
    }
  }

  return (
    <section className="random-number-form">
      <h3>{t.heading}</h3>

      <div className="random-number-row">
        <div>
          <label htmlFor="random-min">{t.min}</label>
          <input id="random-min" type="text" inputMode="decimal" value={min} onChange={(event) => setMin(event.target.value)} />
        </div>
        <div>
          <label htmlFor="random-max">{t.max}</label>
          <input id="random-max" type="text" inputMode="decimal" value={max} onChange={(event) => setMax(event.target.value)} />
        </div>
        <div>
          <label htmlFor="random-quantity">{t.quantity}</label>
          <input
            id="random-quantity"
            type="text"
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="random-decimals">{t.decimals}</label>
          <input
            id="random-decimals"
            type="text"
            inputMode="numeric"
            value={decimals}
            onChange={(event) => setDecimals(event.target.value)}
          />
        </div>
      </div>

      <label className="random-number-unique">
        <input type="checkbox" checked={unique} onChange={(event) => setUnique(event.target.checked)} />
        {t.unique}
      </label>

      <button type="button" onClick={handleGenerate}>
        {t.submit}
      </button>

      {error && <p className="error">{error}</p>}

      {numbers && (
        <div className="result">
          <p>{numbers.join(', ')}</p>
          <ShareButton key={numbers.join(',')} text={numbers.join(', ')} />
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
