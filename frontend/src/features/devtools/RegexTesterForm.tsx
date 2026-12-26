import { useRef, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { runRegex } from '../../utils/runRegex';
import { MAX_SHOWN_MATCHES, type RegexMatch } from '../../utils/testRegex';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Testador de regex',
    locale: 'pt-BR',
    pattern: 'Padrão',
    flags: 'Flags',
    input: 'Texto de teste',
    submit: 'Testar',
    submitting: 'Testando…',
    none: 'Nenhuma ocorrência encontrada.',
    one: '1 ocorrência',
    many: (count: string) => `${count} ocorrências`,
    showing: (count: string) => ` (mostrando as primeiras ${count})`,
    match: 'Ocorrência',
    position: 'Posição',
    groups: 'Grupos',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Regex tester',
    locale: 'en-US',
    pattern: 'Pattern',
    flags: 'Flags',
    input: 'Test text',
    submit: 'Test',
    submitting: 'Testing…',
    none: 'No matches found.',
    one: '1 match',
    many: (count: string) => `${count} matches`,
    showing: (count: string) => ` (showing the first ${count})`,
    match: 'Match',
    position: 'Position',
    groups: 'Groups',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function RegexTesterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [input, setInput] = useState('');
  const [matches, setMatches] = useState<RegexMatch[] | null>(null);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // O teste roda fora da página: se algo mudou enquanto isso, a resposta é
  // do texto antigo e não entra (como no gerador de hash, ADR-089).
  const requestRef = useRef(0);

  function clearResult() {
    requestRef.current++;
    setBusy(false);
    setMatches(null);
    setError('');
  }

  // Num Web Worker com limite de tempo (ADR-090): um padrão catastrófico
  // congelava a aba.
  async function handleTest() {
    const request = ++requestRef.current;
    setBusy(true);
    const result = await runRegex(pattern, flags, input);
    if (request !== requestRef.current) return;
    setBusy(false);
    if (result.ok) {
      setMatches(result.matches);
      setTotal(result.total);
      setError('');
    } else {
      setMatches(null);
      setError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <div className="devtools-row">
        <div>
          <label htmlFor="regex-pattern">{t.pattern}</label>
          <input
            id="regex-pattern"
            type="text"
            placeholder="\d+"
            value={pattern}
            onChange={(event) => {
          setPattern(event.target.value);
          clearResult();
        }}
          />
        </div>
        <div>
          <label htmlFor="regex-flags">{t.flags}</label>
          <input id="regex-flags" type="text" placeholder="gi" value={flags} onChange={(event) => {
          setFlags(event.target.value);
          clearResult();
        }} />
        </div>
      </div>

      <label htmlFor="regex-input" className="sr-only">
        {t.input}
      </label>
      <textarea id="regex-input" rows={6} value={input} onChange={(event) => {
          setInput(event.target.value);
          clearResult();
        }} />

      <div className="devtools-actions">
        <button type="button" onClick={handleTest} disabled={!pattern.trim() || busy}>
          {busy ? t.submitting : t.submit}
        </button>
      </div>

      {error && <p className="error">{translateDevToolsMessage(language, error)}</p>}

      {matches && (
        <div className="result">
          {matches.length === 0 ? (
            <p>{t.none}</p>
          ) : (
            <>
            <p>
              {total === 1 ? t.one : t.many(total.toLocaleString(t.locale))}
              {total > MAX_SHOWN_MATCHES && t.showing(MAX_SHOWN_MATCHES.toLocaleString(t.locale))}
            </p>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t.match}</th>
                  <th>{t.position}</th>
                  <th>{t.groups}</th>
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
            </>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
