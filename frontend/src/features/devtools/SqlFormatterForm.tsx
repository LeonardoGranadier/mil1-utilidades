import { useState } from 'react';
import { ShareButton } from '../../components/ShareButton';
import { formatSql, SQL_DIALECT_LABELS, type SqlDialect } from '../../utils/formatSql';
import { downloadTextFile } from '../../utils/downloadText';
import './devtools-shared.css';

export function SqlFormatterForm() {
  const [input, setInput] = useState('');
  const [dialect, setDialect] = useState<SqlDialect>('auto');
  const [output, setOutput] = useState('');
  const [readAs, setReadAs] = useState('');
  const [error, setError] = useState('');

  function run() {
    const result = formatSql(input, dialect);
    if (result.ok) {
      setOutput(result.output);
      setReadAs(SQL_DIALECT_LABELS[result.dialect]);
      setError('');
    } else {
      setOutput('');
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>Formatador de SQL</h3>

      {/* ADR-090: só o SQL padrão era aceito; PostgreSQL, MySQL e SQL Server davam "SQL inválido". */}
      <label htmlFor="sql-formatter-dialect">Dialeto</label>
      <select id="sql-formatter-dialect" value={dialect} onChange={(event) => setDialect(event.target.value as SqlDialect)}>
        {(Object.keys(SQL_DIALECT_LABELS) as SqlDialect[]).map((key) => (
          <option key={key} value={key}>
            {SQL_DIALECT_LABELS[key]}
          </option>
        ))}
      </select>

      <label htmlFor="sql-formatter-input" className="sr-only">
        SQL de entrada
      </label>
      <textarea
        id="sql-formatter-input"
        rows={8}
        placeholder="select a, b from t where x = 1"
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />

      <div className="devtools-actions">
        <button type="button" onClick={run} disabled={!input.trim()}>
          Formatar
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {output && (
        <div className="result">
          <p className="devtools-read-as">Lido como: {readAs}</p>
          <textarea readOnly rows={8} value={output} />
          <div className="devtools-actions">
            <ShareButton key={output} text={output} />
            <button type="button" onClick={() => downloadTextFile(output, 'formatado.sql')}>
              Baixar .sql
            </button>
          </div>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
