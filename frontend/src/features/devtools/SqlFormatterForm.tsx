import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { ShareButton } from '../../components/ShareButton';
import { formatSql, SQL_DIALECT_LABELS, type SqlDialect } from '../../utils/formatSql';
import { downloadTextFile } from '../../utils/downloadText';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Formatador de SQL',
    dialect: 'Dialeto',
    auto: 'Automático',
    sql: 'SQL padrão',
    input: 'SQL de entrada',
    submit: 'Formatar',
    readAs: (dialect: string) => `Lido como: ${dialect}`,
    download: 'Baixar .sql',
    fileName: 'formatado.sql',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'SQL formatter',
    dialect: 'Dialect',
    auto: 'Automatic',
    sql: 'Standard SQL',
    input: 'SQL input',
    submit: 'Format',
    readAs: (dialect: string) => `Read as: ${dialect}`,
    download: 'Download .sql',
    fileName: 'formatted.sql',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function SqlFormatterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [input, setInput] = useState('');
  const [dialect, setDialect] = useState<SqlDialect>('auto');
  const [output, setOutput] = useState('');
  const [readAs, setReadAs] = useState<SqlDialect>('sql');
  const [error, setError] = useState('');

  const dialectLabel = (key: SqlDialect) => (key === 'auto' || key === 'sql' ? t[key] : SQL_DIALECT_LABELS[key]);

  function run() {
    const result = formatSql(input, dialect);
    if (result.ok) {
      setOutput(result.output);
      setReadAs(result.dialect);
      setError('');
    } else {
      setOutput('');
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      {/* ADR-090: só o SQL padrão era aceito; PostgreSQL, MySQL e SQL Server davam "SQL inválido". */}
      <label htmlFor="sql-formatter-dialect">{t.dialect}</label>
      <select id="sql-formatter-dialect" value={dialect} onChange={(event) => {
          setDialect(event.target.value as SqlDialect);
          setOutput('');
          setError('');
        }}>
        {(Object.keys(SQL_DIALECT_LABELS) as SqlDialect[]).map((key) => (
          <option key={key} value={key}>
            {dialectLabel(key)}
          </option>
        ))}
      </select>

      <label htmlFor="sql-formatter-input" className="sr-only">
        {t.input}
      </label>
      <textarea
        id="sql-formatter-input"
        rows={8}
        placeholder="select a, b from t where x = 1"
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          setOutput('');
          setError('');
        }}
      />

      <div className="devtools-actions">
        <button type="button" onClick={run} disabled={!input.trim()}>
          {t.submit}
        </button>
      </div>

      {error && <p className="error">{translateDevToolsMessage(language, error)}</p>}

      {output && (
        <div className="result">
          <p className="devtools-read-as">{t.readAs(dialectLabel(readAs))}</p>
          <textarea readOnly rows={8} value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
            <button type="button" onClick={() => downloadTextFile(output, t.fileName)}>
              {t.download}
            </button>
          </div>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
