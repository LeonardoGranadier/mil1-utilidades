import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { generateLoremIpsum, type LoremUnit } from '../../utils/loremIpsum';
import { downloadTextFile } from '../../utils/downloadText';
import './LoremIpsumForm.css';

const TEXT = {
  pt: {
    heading: 'Gerador de Lorem Ipsum',
    count: 'Quantidade',
    unit: 'Unidade',
    words: 'Palavras',
    sentences: 'Frases',
    paragraphs: 'Parágrafos',
    submit: 'Gerar',
    error: 'A quantidade deve ser um número inteiro entre 1 e 200.',
    download: 'Baixar .txt',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Lorem Ipsum generator',
    count: 'Quantity',
    unit: 'Unit',
    words: 'Words',
    sentences: 'Sentences',
    paragraphs: 'Paragraphs',
    submit: 'Generate',
    error: 'The quantity must be a whole number from 1 to 200.',
    download: 'Download .txt',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function LoremIpsumForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState('3');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  function handleGenerate() {
    const numCount = Number(count);
    const result = generateLoremIpsum(unit, numCount);
    if (result.ok) {
      setError('');
      setText(result.text);
    } else {
      setError(t.error);
      setText('');
    }
  }

  return (
    <section className="lorem-ipsum-form">
      <h3>{t.heading}</h3>

      <div className="lorem-ipsum-row">
        <div>
          <label htmlFor="lorem-count">{t.count}</label>
          <input id="lorem-count" type="text" inputMode="numeric" value={count} onChange={(event) => setCount(event.target.value)} />
        </div>
        <div>
          <label htmlFor="lorem-unit">{t.unit}</label>
          <select id="lorem-unit" value={unit} onChange={(event) => setUnit(event.target.value as LoremUnit)}>
            <option value="words">{t.words}</option>
            <option value="sentences">{t.sentences}</option>
            <option value="paragraphs">{t.paragraphs}</option>
          </select>
        </div>
      </div>

      <button type="button" onClick={handleGenerate}>
        {t.submit}
      </button>

      {error && <p className="error">{error}</p>}

      {text && (
        <div className="result">
          <textarea readOnly rows={8} value={text} />
          <div className="lorem-ipsum-actions">
            <ShareButton key={text} text={text} />
            <button type="button" onClick={() => downloadTextFile(text, 'lorem-ipsum.txt')}>
              {t.download}
            </button>
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
