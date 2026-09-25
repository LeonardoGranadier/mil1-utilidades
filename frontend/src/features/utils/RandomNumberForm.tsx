import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { generateRandomNumbers } from '../../utils/randomNumberGenerator';
import './RandomNumberForm.css';

export function RandomNumberForm() {
  const [min, setMin] = useState('1');
  const [max, setMax] = useState('100');
  const [quantity, setQuantity] = useState('5');
  const [unique, setUnique] = useState(false);
  const [decimals, setDecimals] = useState('0');
  const [numbers, setNumbers] = useState<number[] | null>(null);
  const [error, setError] = useState('');

  function handleGenerate() {
    const result = generateRandomNumbers({
      min: Number(min),
      max: Number(max),
      quantity: Number(quantity),
      unique,
      decimals: Number(decimals),
    });
    if (result.ok) {
      setError('');
      setNumbers(result.numbers);
    } else {
      setError(result.error);
      setNumbers(null);
    }
  }

  return (
    <section className="random-number-form">
      <h3>Gerador de números aleatórios</h3>

      <div className="random-number-row">
        <div>
          <label htmlFor="random-min">Mínimo</label>
          <input id="random-min" type="text" inputMode="decimal" value={min} onChange={(event) => setMin(event.target.value)} />
        </div>
        <div>
          <label htmlFor="random-max">Máximo</label>
          <input id="random-max" type="text" inputMode="decimal" value={max} onChange={(event) => setMax(event.target.value)} />
        </div>
        <div>
          <label htmlFor="random-quantity">Quantidade</label>
          <input
            id="random-quantity"
            type="text"
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="random-decimals">Casas decimais</label>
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
        Não repetir números
      </label>

      <button type="button" onClick={handleGenerate}>
        Gerar
      </button>

      {error && <p className="error">{error}</p>}

      {numbers && (
        <div className="result">
          <p>{numbers.join(', ')}</p>
          <ShareButton key={numbers.join(',')} text={numbers.join(', ')} />
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
