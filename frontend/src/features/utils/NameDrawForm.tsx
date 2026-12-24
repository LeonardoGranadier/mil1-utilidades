import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { drawNames, type NameDrawError } from '../../utils/nameDraw';
import './local-tool-shared.css';

const TEXT = {
  pt: {
    heading: 'Sorteio de nomes',
    names: 'Participantes (um por linha)',
    quantity: 'Quantos sortear',
    duplicates: 'Contar nomes repetidos só uma vez',
    draw: 'Sortear',
    errors: {
      empty: 'Digite pelo menos um nome.',
      quantity: 'A quantidade deve ser um número inteiro a partir de 1.',
      'too-many': 'Há menos participantes do que a quantidade a sortear.',
    },
    result: (total: number) => `Resultado entre ${total} ${total === 1 ? 'participante' : 'participantes'}`,
    hint: 'Sorteado no seu navegador — os nomes não são enviados para nossos servidores nem ficam salvos.',
  },
  en: {
    heading: 'Random name picker',
    names: 'Participants (one per line)',
    quantity: 'How many to draw',
    duplicates: 'Count repeated names only once',
    draw: 'Draw',
    errors: {
      empty: 'Enter at least one name.',
      quantity: 'The quantity must be a whole number, 1 or more.',
      'too-many': 'There are fewer participants than the number to draw.',
    },
    result: (total: number) => `Result from ${total} ${total === 1 ? 'participant' : 'participants'}`,
    hint: 'Drawn in your browser — the names are not sent to our servers or saved.',
  },
};

export function NameDrawForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [names, setNames] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [result, setResult] = useState<{ winners: string[]; total: number } | null>(null);
  const [error, setError] = useState<NameDrawError | null>(null);

  function handleDraw() {
    const drawn = drawNames(names, quantity.trim() === '' ? NaN : Number(quantity), removeDuplicates);
    setResult(drawn.ok ? drawn : null);
    setError(drawn.ok ? null : drawn.error);
  }

  const resultText = result?.winners.map((name, index) => `${index + 1}. ${name}`).join('\n') ?? '';

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>

      <label htmlFor="name-draw-names">{t.names}</label>
      <textarea id="name-draw-names" rows={8} placeholder={'Ana\nBruno\nCarla'} value={names} onChange={(event) => setNames(event.target.value)} />

      <label htmlFor="name-draw-quantity">{t.quantity}</label>
      <input id="name-draw-quantity" type="text" inputMode="numeric" value={quantity} onChange={(event) => setQuantity(event.target.value)} />

      <label className="local-tool-checkbox">
        <input type="checkbox" checked={removeDuplicates} onChange={(event) => setRemoveDuplicates(event.target.checked)} />
        {t.duplicates}
      </label>

      <div className="local-tool-actions">
        <button type="button" onClick={handleDraw}>
          {t.draw}
        </button>
      </div>

      {error && (
        <p className="error" role="alert">
          {t.errors[error]}
        </p>
      )}

      {result && (
        <div className="result" aria-live="polite">
          <p>{t.result(result.total)}</p>
          <ol>
            {result.winners.map((name, index) => (
              <li key={index}>
                <strong>{name}</strong>
              </li>
            ))}
          </ol>
          <ShareButton key={resultText} text={resultText} />
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
