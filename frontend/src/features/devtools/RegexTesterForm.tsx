import { useState } from 'react';
import { testRegex, type RegexMatch } from '../../utils/testRegex';
import './devtools-shared.css';

export function RegexTesterForm() {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [input, setInput] = useState('');
  const [matches, setMatches] = useState<RegexMatch[] | null>(null);
  const [error, setError] = useState('');

  function handleTest() {
    const result = testRegex(pattern, flags, input);
    if (result.ok) {
      setMatches(result.matches);
      setError('');
    } else {
      setMatches(null);
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>Testador de regex</h3>

      <div className="devtools-row">
        <div>
          <label htmlFor="regex-pattern">Padrão</label>
          <input
            id="regex-pattern"
            type="text"
            placeholder="\\d+"
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="regex-flags">Flags</label>
          <input id="regex-flags" type="text" placeholder="gi" value={flags} onChange={(event) => setFlags(event.target.value)} />
        </div>
      </div>

      <label htmlFor="regex-input" className="sr-only">
        Texto de teste
      </label>
      <textarea id="regex-input" rows={6} value={input} onChange={(event) => setInput(event.target.value)} />

      <div className="devtools-actions">
        <button type="button" onClick={handleTest} disabled={!pattern.trim()}>
          Testar
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {matches && (
        <div className="result">
          {matches.length === 0 ? (
            <p>Nenhuma ocorrência encontrada.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Ocorrência</th>
                  <th>Posição</th>
                  <th>Grupos</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((match, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{match.match}</td>
                    <td>{match.index}</td>
                    <td>{match.groups.length > 0 ? match.groups.join(', ') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
