import { useDeferredValue, useMemo, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getTextStats } from '../../utils/textStats';
import './local-tool-shared.css';

const TEXT = {
  pt: {
    heading: 'Contador de caracteres e palavras',
    label: 'Seu texto',
    placeholder: 'Digite ou cole o texto aqui…',
    characters: 'Caracteres',
    charactersNoSpaces: 'Sem espaços',
    words: 'Palavras',
    sentences: 'Frases',
    paragraphs: 'Parágrafos',
    lines: 'Linhas',
    reading: 'Tempo de leitura',
    clear: 'Limpar',
    hint: 'Contado no seu navegador — o texto não é enviado para nossos servidores.',
  },
  en: {
    heading: 'Character and word counter',
    label: 'Your text',
    placeholder: 'Type or paste your text here…',
    characters: 'Characters',
    charactersNoSpaces: 'Without spaces',
    words: 'Words',
    sentences: 'Sentences',
    paragraphs: 'Paragraphs',
    lines: 'Lines',
    reading: 'Reading time',
    clear: 'Clear',
    hint: 'Counted in your browser — the text is not sent to our servers.',
  },
};

function formatSeconds(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
}

export function TextCounterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  // Num texto muito longo a contagem pode atrasar um pouco; a digitação, não.
  const deferredText = useDeferredValue(text);
  const stats = useMemo(() => getTextStats(deferredText), [deferredText]);
  const locale = language === 'pt' ? 'pt-BR' : 'en-US';

  return (
    <section className="local-tool-form">
      <h3>{t.heading}</h3>

      <label htmlFor="text-counter-input">{t.label}</label>
      <textarea id="text-counter-input" rows={10} placeholder={t.placeholder} value={text} onChange={(event) => setText(event.target.value)} />

      <div className="local-tool-actions">
        <button type="button" onClick={() => setText('')} disabled={text === ''}>
          {t.clear}
        </button>
      </div>

      <div className="result">
        <dl className="local-tool-stats">
          {(['characters', 'charactersNoSpaces', 'words', 'sentences', 'paragraphs', 'lines'] as const).map((key) => (
            <div key={key}>
              <dt>{t[key]}</dt>
              <dd>{stats[key].toLocaleString(locale)}</dd>
            </div>
          ))}
          <div>
            <dt>{t.reading}</dt>
            <dd>{formatSeconds(stats.readingSeconds)}</dd>
          </div>
        </dl>
      </div>

      <p className="hint">{t.hint}</p>
    </section>
  );
}
