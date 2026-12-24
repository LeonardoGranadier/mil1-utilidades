import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { downloadTextFile } from '../../utils/downloadText';
import { jsonToTypeScript } from '../../utils/jsonToTypeScript';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'JSON → TypeScript',
    input: 'JSON de exemplo',
    name: 'Nome do tipo principal',
    generate: 'Gerar tipos',
    empty: 'Cole um JSON para gerar os tipos.',
    invalid: (line: number, column: number) => `JSON inválido na linha ${line}, coluna ${column}. Confira vírgulas, aspas e chaves.`,
    output: 'Tipos gerados',
    download: 'Baixar .ts',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'JSON → TypeScript',
    input: 'Sample JSON',
    name: 'Main type name',
    generate: 'Generate types',
    empty: 'Paste some JSON to generate the types.',
    invalid: (line: number, column: number) => `Invalid JSON at line ${line}, column ${column}. Check commas, quotes and braces.`,
    output: 'Generated types',
    download: 'Download .ts',
    hint: 'Runs entirely in your browser — nothing is sent to our servers.',
  },
};

export function JsonToTypeScriptForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [name, setName] = useState('Root');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function handleGenerate() {
    if (input.trim() === '') {
      setOutput('');
      setError(t.empty);
      return;
    }
    const result = jsonToTypeScript(input, name);
    setOutput(result.ok ? result.output : '');
    setError(result.ok ? '' : t.invalid(result.line, result.column));
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="json-ts-input">{t.input}</label>
      <textarea
        id="json-ts-input"
        rows={10}
        spellCheck={false}
        placeholder={'{ "id": 1, "tags": ["a"] }'}
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <label htmlFor="json-ts-name">{t.name}</label>
      <input id="json-ts-name" type="text" autoComplete="off" value={name} onChange={(event) => setName(event.target.value)} />

      <div className="devtools-actions">
        <button type="button" onClick={handleGenerate}>
          {t.generate}
        </button>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {output && (
        <div className="result">
          <label htmlFor="json-ts-output">{t.output}</label>
          <textarea id="json-ts-output" rows={12} readOnly value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
            <button type="button" onClick={() => downloadTextFile(`${output}\n`, 'types.ts')}>
              {t.download}
            </button>
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
