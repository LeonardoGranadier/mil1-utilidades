import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { checkLibraries } from '../../services/publicData';
import { ECOSYSTEMS, MAX_LIBRARIES, parseLibraryList, type Ecosystem, type LibraryCheck, type LibraryList } from '../../utils/libraries';
import { safeVersion } from '../../utils/npmPackage';
import { useLoad } from '../geography/useLoad';
import { FlawList } from './FlawList';
import './devtools-shared.css';
import './LookupForm.css';

const TEXT = {
  pt: {
    heading: 'Falhas em bibliotecas',
    ecosystem: 'Linguagem',
    list: 'Bibliotecas com versão, uma por linha, ou o arquivo inteiro',
    submit: 'Procurar falhas',
    invalid: 'Não encontrei nenhuma biblioteca nesse texto. Confira a linguagem escolhida e o formato.',
    tooMany: `São bibliotecas demais. O limite é de ${MAX_LIBRARIES} por vez.`,
    noVersions: 'Nenhuma biblioteca do texto tem versão, e sem ela não dá para procurar.',
    loading: (count: number) => (count === 1 ? 'Verificando 1 biblioteca…' : `Verificando ${count} bibliotecas…`),
    unavailable: 'Não foi possível verificar agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    summary: (total: number, flawed: number) =>
      `${total} ${total === 1 ? 'biblioteca verificada' : 'bibliotecas verificadas'}: ${flawed === 0 ? 'nenhuma falha conhecida' : flawed === 1 ? '1 com falhas conhecidas' : `${flawed} com falhas conhecidas`}.`,
    upgrade: (version: string) => `Todas estas falhas estão corrigidas na versão ${version}.`,
    noFix: 'Pelo menos uma destas falhas ainda não tem versão corrigida informada.',
    details: (count: number) => (count === 1 ? 'Ver 1 falha' : `Ver ${count} falhas`),
    noDetails: 'Tem falhas conhecidas, mas os detalhes não carregaram. Tente de novo.',
    missing: 'Não encontradas na base pública. Confira o nome e a versão; se forem bibliotecas internas da empresa, é normal:',
    unsure: 'Sem falhas conhecidas, mas não deu para confirmar que esta versão existe:',
    clean: (count: number) => (count === 1 ? 'Ver a biblioteca sem falhas conhecidas' : `Ver as ${count} sem falhas conhecidas`),
    skipped: 'Ficaram de fora por não terem versão no texto:',
    mavenTip: 'No Maven com Spring Boot, muitas versões vêm do projeto pai. Para verificar tudo, cole aqui o resultado do comando',
    hint: 'O arquivo é lido no seu navegador. Só os nomes e as versões das bibliotecas vão para o OSV.dev e o deps.dev, do Google; se o nome de uma biblioteca interna for sigiloso, apague a linha antes. Em intervalos como ^18.2.0, vale a menor versão. Não ter falha conhecida não garante que a biblioteca é segura.',
  },
  en: {
    heading: 'Library security flaws',
    ecosystem: 'Language',
    list: 'Libraries with their version, one per line, or the whole file',
    submit: 'Look for flaws',
    invalid: 'No library was found in this text. Check the chosen language and the format.',
    tooMany: `Too many libraries. The limit is ${MAX_LIBRARIES} at a time.`,
    noVersions: 'None of the libraries in the text has a version, which is needed for the search.',
    loading: (count: number) => (count === 1 ? 'Checking 1 library…' : `Checking ${count} libraries…`),
    unavailable: 'Could not check right now. Check your connection.',
    retry: 'Try again',
    summary: (total: number, flawed: number) =>
      `${total} ${total === 1 ? 'library' : 'libraries'} checked: ${flawed === 0 ? 'no known flaws' : `${flawed} with known flaws`}.`,
    upgrade: (version: string) => `All of these flaws are fixed in version ${version}.`,
    noFix: 'At least one of these flaws has no fixed version listed yet.',
    details: (count: number) => (count === 1 ? 'Show 1 flaw' : `Show ${count} flaws`),
    noDetails: 'It has known flaws, but the details did not load. Try again.',
    missing: 'Not found in the public database. Check the name and version; for internal company libraries, this is normal:',
    unsure: 'No known flaws, but this version could not be confirmed to exist:',
    clean: (count: number) => (count === 1 ? 'Show the library with no known flaws' : `Show the ${count} with no known flaws`),
    skipped: 'Left out because the text gives no version:',
    mavenTip: 'With Maven and Spring Boot, many versions come from the parent project. To check everything, paste here the output of',
    hint: 'The file is read in your browser. Only the names and versions of the libraries are sent to OSV.dev and to deps.dev, by Google; if the name of an internal library is confidential, delete its line first. In ranges such as ^18.2.0, the lowest version is used. Having no known flaw does not guarantee that a library is safe.',
  },
};

const PLACEHOLDERS: Record<Ecosystem, string> = {
  Maven: 'org.apache.logging.log4j:log4j-core:2.14.1\n\npom.xml, build.gradle',
  npm: 'lodash@4.17.15\n\npackage.json, package-lock.json',
  PyPI: 'django==3.2\n\nrequirements.txt',
  Go: 'github.com/gin-gonic/gin v1.7.0\n\ngo.mod',
  NuGet: 'Newtonsoft.Json 12.0.1\n\n.csproj',
  'crates.io': 'tokio = "1.0.0"\n\nCargo.toml',
  RubyGems: 'rails 7.0.1\n\nGemfile.lock',
};

const load = (key: string) => {
  const { ecosystem, libraries } = JSON.parse(key) as LibraryList;
  return checkLibraries(ecosystem, libraries);
};

const labelOf = ({ name, version }: LibraryCheck) => `${name} ${version}`;

export function LibraryFlawsForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [ecosystem, setEcosystem] = useState<Ecosystem>('Maven');
  const [text, setText] = useState('');
  const [list, setList] = useState<LibraryList | null>(null);
  const [error, setError] = useState<'invalid' | 'tooMany' | null>(null);
  const { data, failed, retry } = useLoad(list && list.libraries.length > 0 ? JSON.stringify(list) : null, load);

  function clear() {
    setList(null);
    setError(null);
  }

  function check() {
    const parsed = parseLibraryList(text, ecosystem);
    if (!parsed || parsed.libraries.length > MAX_LIBRARIES) {
      setList(null);
      setError(parsed ? 'tooMany' : 'invalid');
      return;
    }
    setEcosystem(parsed.ecosystem);
    setError(null);
    setList(parsed);
  }

  const flawed = (data ?? []).filter(({ flaws }) => flaws === null || flaws.length > 0);
  const rest = (data ?? []).filter(({ flaws }) => flaws?.length === 0);
  const missing = rest.filter(({ exists }) => exists === false);
  const unsure = rest.filter(({ exists }) => exists === null);
  const clean = rest.filter(({ exists }) => exists === true);
  const names = (title: string, items: string[], warning = false) =>
    items.length > 0 && (
      <p className={warning ? 'lookup-warning' : undefined}>
        <strong>{title}</strong> {items.join(', ')}
      </p>
    );

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="flaws-ecosystem">{t.ecosystem}</label>
      <select
        id="flaws-ecosystem"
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

      <label htmlFor="flaws-list">{t.list}</label>
      <textarea
        id="flaws-list"
        rows={8}
        spellCheck={false}
        autoCapitalize="none"
        placeholder={PLACEHOLDERS[ecosystem]}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          clear();
        }}
      />
      <div className="devtools-actions">
        <button type="button" onClick={check}>
          {t.submit}
        </button>
      </div>

      {error && (
        <p className="error" role="alert">
          {t[error]}
        </p>
      )}
      {list && list.libraries.length === 0 && (
        <p className="error" role="alert">
          {t.noVersions}
        </p>
      )}
      {list && list.libraries.length > 0 && !data && !failed && <p role="status">{t.loading(list.libraries.length)}</p>}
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

      {list && (data || list.libraries.length === 0) && (
        <div className="lookup-result">
          {data && (
            <p role="status">
              <strong>{t.summary(data.length - missing.length, flawed.length)}</strong>
            </p>
          )}
          {flawed.map((item) => {
            const fix = item.flaws && safeVersion(item.flaws);
            return (
              <div key={labelOf(item)} className="library-flaws">
                <h4>{labelOf(item)}</h4>
                {item.flaws === null ? (
                  <p>{t.noDetails}</p>
                ) : (
                  <>
                    <p>{fix ? t.upgrade(fix) : t.noFix}</p>
                    <details open={flawed.length === 1}>
                      <summary>{t.details(item.flaws.length)}</summary>
                      <FlawList flaws={item.flaws} />
                    </details>
                  </>
                )}
              </div>
            );
          })}
          {names(t.missing, missing.map(labelOf), true)}
          {names(t.unsure, unsure.map(labelOf), true)}
          {clean.length > 0 && (
            <details>
              <summary>{t.clean(clean.length)}</summary>
              <p>{clean.map(labelOf).join(', ')}</p>
            </details>
          )}
          {names(t.skipped, list.withoutVersion)}
          {list.ecosystem === 'Maven' && list.withoutVersion.length > 0 && (
            <p>
              {t.mavenTip} <code>mvn dependency:list</code>
            </p>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
