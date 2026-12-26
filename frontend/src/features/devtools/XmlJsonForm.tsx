import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { useLanguage } from '../../context/useLanguage';
import { downloadTextFile } from '../../utils/downloadText';
import { jsonToXml, xmlToJson, type XmlError } from '../../utils/xmlJson';
import './devtools-shared.css';

type Direction = 'xml-to-json' | 'json-to-xml';

const TEXT = {
  pt: {
    heading: 'XML ↔ JSON',
    direction: 'Direção',
    xmlInput: 'XML de entrada',
    jsonInput: 'JSON de entrada',
    xmlPlaceholder: '<livro id="1"><titulo>Dom Casmurro</titulo></livro>',
    jsonPlaceholder: '{"livro":{"@id":"1","titulo":"Dom Casmurro"}}',
    submit: 'Converter',
    output: 'Resultado',
    download: 'Baixar',
    fileName: 'convertido',
    invalidXml: 'XML inválido. Confira se toda etiqueta é fechada e se há um só elemento por fora de tudo.',
    invalidJson: 'JSON inválido. Confira vírgulas, aspas e chaves.',
    entity: 'Por segurança, XML com entidades próprias (<!ENTITY>) não é aceito.',
    tooDeep: 'O conteúdo tem níveis demais, um dentro do outro.',
    badName: (name: string) => `"${name}" não pode ser nome de elemento em XML: ele não aceita espaços nem começa com número.`,
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores. Atributos viram chaves com @, e os valores do XML continuam texto, para não perder zeros à esquerda. Comentários são descartados.',
  },
  en: {
    heading: 'XML ↔ JSON',
    direction: 'Direction',
    xmlInput: 'XML input',
    jsonInput: 'JSON input',
    xmlPlaceholder: '<book id="1"><title>Emma</title></book>',
    jsonPlaceholder: '{"book":{"@id":"1","title":"Emma"}}',
    submit: 'Convert',
    output: 'Result',
    download: 'Download',
    fileName: 'converted',
    invalidXml: 'Invalid XML. Check that every tag is closed and that a single element wraps everything.',
    invalidJson: 'Invalid JSON. Check commas, quotes and braces.',
    entity: 'For safety, XML with its own entities (<!ENTITY>) is not accepted.',
    tooDeep: 'The content has too many levels, one inside the other.',
    badName: (name: string) => `"${name}" cannot be an XML element name: spaces are not allowed and it cannot start with a number.`,
    hint: 'Runs entirely in your browser. Nothing is sent to our servers. Attributes become keys with @, and XML values stay as text so leading zeros are kept. Comments are dropped.',
  },
};

export function XmlJsonForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [direction, setDirection] = useState<Direction>('xml-to-json');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<XmlError | null>(null);
  const toJson = direction === 'xml-to-json';

  function clear() {
    setOutput('');
    setError(null);
  }

  function handleConvert() {
    const result = toJson ? xmlToJson(input) : jsonToXml(input);
    setOutput(result.ok ? result.output : '');
    setError(result.ok ? null : result.error);
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="xml-json-direction">{t.direction}</label>
      <select
        id="xml-json-direction"
        value={direction}
        onChange={(event) => {
          setDirection(event.target.value as Direction);
          clear();
        }}
      >
        <option value="xml-to-json">XML → JSON</option>
        <option value="json-to-xml">JSON → XML</option>
      </select>

      <label htmlFor="xml-json-input">{toJson ? t.xmlInput : t.jsonInput}</label>
      <textarea
        id="xml-json-input"
        rows={8}
        spellCheck={false}
        placeholder={toJson ? t.xmlPlaceholder : t.jsonPlaceholder}
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          clear();
        }}
      />

      <div className="devtools-actions">
        <button type="button" onClick={handleConvert} disabled={!input.trim()}>
          {t.submit}
        </button>
      </div>

      {error && (
        <p className="error" role="alert">
          {typeof error === 'string' ? t[error] : t.badName(error.badName)}
        </p>
      )}
      {output && (
        <div className="result">
          <label htmlFor="xml-json-output">{t.output}</label>
          <textarea id="xml-json-output" rows={12} readOnly value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
            <button type="button" onClick={() => downloadTextFile(output, `${t.fileName}.${toJson ? 'json' : 'xml'}`)}>
              {t.download}
            </button>
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
