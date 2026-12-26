import { useState, type ReactNode } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getLibrarySummary } from '../../services/publicData';
import { ECOSYSTEMS, parseNames, type Ecosystem, type LibrarySummary } from '../../utils/libraries';
import { useLoad } from '../geography/useLoad';
import './devtools-shared.css';
import './LookupForm.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Comparar bibliotecas',
    ecosystem: 'Linguagem',
    names: 'De 2 a 4 bibliotecas, separadas por vírgula',
    submit: 'Comparar',
    invalid: 'Digite de 2 a 4 nomes, separados por vírgula.',
    invalidMaven: 'Digite de 2 a 4 nomes, separados por vírgula, no formato grupo:artefato, como com.google.code.gson:gson.',
    loading: 'Consultando as bibliotecas…',
    unavailable: 'Não foi possível consultar agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    unknown: 'Não encontradas:',
    data: 'Dados',
    version: 'Versão atual',
    published: 'Publicada em',
    first: 'Primeira versão',
    count: 'Versões publicadas',
    license: 'Licença',
    dependencies: 'Dependências diretas',
    downloads: 'Downloads na semana',
    stars: 'Estrelas no GitHub',
    issues: 'Pendências abertas no GitHub',
    flaws: 'Falhas conhecidas na versão atual',
    none: 'nenhuma',
    noData: 'sem dados',
    hint: 'Fontes: deps.dev, do Google, OSV.dev, npm e PyPI, que recebem os nomes. Estrelas e downloads mostram popularidade, não qualidade. Uma versão antiga pode ser sinal de abandono ou só de um projeto pronto: veja o repositório antes de decidir. Os downloads só existem para o npm, e as dependências, para npm e Python.',
  },
  en: {
    locale: 'en-US',
    heading: 'Compare libraries',
    ecosystem: 'Language',
    names: '2 to 4 libraries, separated by commas',
    submit: 'Compare',
    invalid: 'Type 2 to 4 names, separated by commas.',
    invalidMaven: 'Type 2 to 4 names, separated by commas, in the group:artifact format, such as com.google.code.gson:gson.',
    loading: 'Looking up the libraries…',
    unavailable: 'Could not look it up right now. Check your connection.',
    retry: 'Try again',
    unknown: 'Not found:',
    data: 'Data',
    version: 'Current version',
    published: 'Published on',
    first: 'First version',
    count: 'Published versions',
    license: 'License',
    dependencies: 'Direct dependencies',
    downloads: 'Downloads in a week',
    stars: 'GitHub stars',
    issues: 'Open issues on GitHub',
    flaws: 'Known flaws in the current version',
    none: 'none',
    noData: 'no data',
    hint: 'Sources: deps.dev, by Google, OSV.dev, npm and PyPI, which receive the names. Stars and downloads show popularity, not quality. An old version may mean an abandoned project or just a finished one: look at the repository before you decide. Downloads are only available for npm, and dependencies for npm and Python.',
  },
};

const EXAMPLES: Record<Ecosystem, string> = {
  Maven: 'com.google.code.gson:gson, com.fasterxml.jackson.core:jackson-databind',
  npm: 'react, vue, svelte',
  PyPI: 'flask, django, fastapi',
  Go: 'github.com/gin-gonic/gin, github.com/labstack/echo/v4',
  NuGet: 'Newtonsoft.Json, System.Text.Json',
  'crates.io': 'actix-web, axum',
  RubyGems: 'rails, sinatra',
};

const load = async (key: string) => {
  const [ecosystem, ...names] = key.split(' ');
  const answers = await Promise.all(names.map((name) => getLibrarySummary(ecosystem as Ecosystem, name)));
  return {
    found: answers.filter((answer): answer is LibrarySummary => answer !== 'unknown'),
    unknown: names.filter((_, index) => answers[index] === 'unknown'),
  };
};

export function CompareLibrariesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [ecosystem, setEcosystem] = useState<Ecosystem>('npm');
  const [text, setText] = useState('');
  const [key, setKey] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const { data, failed, retry } = useLoad(key, load);

  function clear() {
    setKey(null);
    setWrong(false);
  }

  const number = (value: number | null) => value?.toLocaleString(t.locale) ?? null;
  const compact = (value: number | null) => value?.toLocaleString(t.locale, { notation: 'compact', maximumFractionDigits: 1 }) ?? null;
  const date = (value: string | null) =>
    value && new Date(value).toLocaleDateString(t.locale, { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

  const rows: [label: string, value: (library: LibrarySummary) => ReactNode][] = [
    [t.version, ({ current }) => current.version],
    [t.published, ({ current }) => date(current.published)],
    [t.first, ({ first }) => date(first)],
    [t.count, ({ count }) => number(count)],
    [t.license, ({ licenses }) => licenses.join(', ') || null],
    [t.dependencies, ({ dependencies }) => (dependencies === 0 ? t.none : number(dependencies))],
    [t.downloads, ({ weeklyDownloads }) => compact(weeklyDownloads)],
    [
      t.stars,
      ({ stars, project }) =>
        stars !== null && project ? (
          <a href={`https://${project}`} target="_blank" rel="noreferrer">
            {compact(stars)}
          </a>
        ) : null,
    ],
    [t.issues, ({ openIssues }) => number(openIssues)],
    [t.flaws, ({ flaws }) => (flaws === 0 ? t.none : number(flaws))],
  ];

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const names = parseNames(text, ecosystem);
          setKey(names && [ecosystem, ...names].join(' '));
          setWrong(!names);
        }}
      >
        <label htmlFor="compare-ecosystem">{t.ecosystem}</label>
        <select
          id="compare-ecosystem"
          value={ecosystem}
          onChange={(event) => {
            setEcosystem(event.target.value as Ecosystem);
            clear();
          }}
        >
          {(Object.keys(ECOSYSTEMS) as Ecosystem[]).map((id) => (
            <option key={id} value={id}>
              {ECOSYSTEMS[id].label}
            </option>
          ))}
        </select>

        <label htmlFor="compare-names">{t.names}</label>
        <input
          id="compare-names"
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={EXAMPLES[ecosystem]}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            clear();
          }}
        />
        <div className="devtools-actions">
          <button type="submit">{t.submit}</button>
        </div>
      </form>

      {wrong && (
        <p className="error" role="alert">
          {ecosystem === 'Maven' ? t.invalidMaven : t.invalid}
        </p>
      )}
      {key && !data && !failed && <p role="status">{t.loading}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <div className="devtools-actions">
            <button type="button" onClick={retry}>
              {t.retry}
            </button>
          </div>
        </>
      )}

      {data && (
        <div className="lookup-result">
          {data.unknown.length > 0 && (
            <p className="lookup-warning">
              <strong>{t.unknown}</strong> {data.unknown.join(', ')}
            </p>
          )}
          {data.found.length > 0 && (
            <div className="library-table" tabIndex={0} role="region" aria-label={t.heading}>
              <table style={{ minWidth: 98 + 76 * data.found.length }}>
                <thead>
                  <tr>
                    <th scope="col">{t.data}</th>
                    {data.found.map(({ name }) => (
                      <th key={name} scope="col">
                        {name.split(/(?<=[:/])/).map((part, index) => (
                          <span key={index}>
                            {part}
                            <wbr />
                          </span>
                        ))}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows
                    .filter(([, value]) => data.found.some((library) => value(library) !== null))
                    .map(([label, value]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        {data.found.map((library) => (
                          <td key={library.name}>{value(library) ?? <small>{t.noData}</small>}</td>
                        ))}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
