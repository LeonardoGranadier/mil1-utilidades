import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { downloadTextFile } from '../../utils/downloadText';
import { jsonToJava, type JavaStyle } from '../../utils/jsonToJava';
import { toTypeName } from '../../utils/jsonToTypeScript';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'JSON → Java',
    input: 'JSON de exemplo',
    name: 'Nome da classe principal',
    style: 'Formato',
    record: 'Record (Java 16 ou mais novo)',
    classStyle: 'Classe com get e set',
    generate: 'Gerar código',
    empty: 'Cole um JSON para gerar o código.',
    invalid: (line: number, column: number) => `JSON inválido na linha ${line}, coluna ${column}. Confira vírgulas, aspas e chaves.`,
    output: 'Código gerado',
    download: 'Baixar .java',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores. Quando o nome no JSON não serve em Java, o código usa @JsonProperty, da biblioteca Jackson.',
  },
  en: {
    heading: 'JSON → Java',
    input: 'Sample JSON',
    name: 'Main class name',
    style: 'Format',
    record: 'Record (Java 16 or newer)',
    classStyle: 'Class with getters and setters',
    generate: 'Generate code',
    empty: 'Paste some JSON to generate the code.',
    invalid: (line: number, column: number) => `Invalid JSON at line ${line}, column ${column}. Check commas, quotes and braces.`,
    output: 'Generated code',
    download: 'Download .java',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers. When a JSON name does not work in Java, the code uses @JsonProperty, from the Jackson library.',
  },
};

export function JsonToJavaForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [name, setName] = useState('Root');
  const [style, setStyle] = useState<JavaStyle>('record');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function clear() {
    setOutput('');
    setError('');
  }

  function handleGenerate() {
    if (input.trim() === '') {
      setOutput('');
      setError(t.empty);
      return;
    }
    const result = jsonToJava(input, name, style);
    setOutput(result.ok ? result.output : '');
    setError(result.ok ? '' : t.invalid(result.line, result.column));
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="json-java-input">{t.input}</label>
      <textarea
        id="json-java-input"
        rows={10}
        spellCheck={false}
        placeholder={'{ "id": 1, "tags": ["a"] }'}
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          clear();
        }}
      />

      <label htmlFor="json-java-name">{t.name}</label>
      <input
        id="json-java-name"
        type="text"
        autoComplete="off"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          clear();
        }}
      />

      <label htmlFor="json-java-style">{t.style}</label>
      <select
        id="json-java-style"
        value={style}
        onChange={(event) => {
          setStyle(event.target.value as JavaStyle);
          clear();
        }}
      >
        <option value="record">{t.record}</option>
        <option value="class">{t.classStyle}</option>
      </select>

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
          <label htmlFor="json-java-output">{t.output}</label>
          <textarea id="json-java-output" rows={12} readOnly value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
            <button type="button" onClick={() => downloadTextFile(`${output}\n`, `${toTypeName(name.trim() || 'Root')}.java`)}>
              {t.download}
            </button>
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
