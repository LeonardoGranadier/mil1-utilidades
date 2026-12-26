import { useLanguage } from '../../context/useLanguage';
import { getPythonPackage } from '../../services/publicData';
import { parsePythonName } from '../../utils/pythonPackage';
import { FlawList } from './FlawList';
import { Facts, LookupForm } from './LookupForm';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Pacote Python (PyPI)',
    label: 'Nome do pacote',
    placeholder: 'Ex.: requests ou django==3.2',
    invalid: 'Digite o nome de um pacote, como requests. A versão é opcional: django==3.2.',
    unknown: 'Esse pacote ou essa versão não existe no PyPI.',
    yanked: 'O autor retirou esta versão. Use outra.',
    license: 'Licença',
    published: 'Publicada em',
    python: 'Versão do Python',
    dependencies: 'Dependências diretas',
    optional: (count: number) => (count === 1 ? 'mais 1 opcional' : `mais ${count} opcionais`),
    size: 'Tamanho do download',
    needs: 'Precisa de:',
    security: 'Falhas de segurança conhecidas',
    page: 'Ver no PyPI',
    hint: 'Fontes: PyPI e OSV.dev, que recebem o nome do pacote. O PyPI não analisa o que é publicado lá: confira a escrita do nome antes de instalar, porque existem cópias maliciosas com nomes parecidos.',
  },
  en: {
    locale: 'en-US',
    heading: 'Python package (PyPI)',
    label: 'Package name',
    placeholder: 'E.g. requests or django==3.2',
    invalid: 'Type the name of a package, such as requests. The version is optional: django==3.2.',
    unknown: 'This package or version does not exist on PyPI.',
    yanked: 'The author withdrew this version. Use another one.',
    license: 'License',
    published: 'Published on',
    python: 'Python version',
    dependencies: 'Direct dependencies',
    optional: (count: number) => `plus ${count} optional`,
    size: 'Download size',
    needs: 'Needs:',
    security: 'Known security flaws',
    page: 'See on PyPI',
    hint: 'Sources: PyPI and OSV.dev, which receive the name of the package. PyPI does not review what is published there: check the spelling before you install, because malicious copies with similar names exist.',
  },
};

const parse = (text: string) => {
  const wanted = parsePythonName(text);
  return wanted && `${wanted.name} ${wanted.version}`;
};
const load = (key: string) => {
  const [name, version] = key.split(' ');
  return getPythonPackage(name, version);
};

export function PythonPackageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const number = (value: number, digits = 0) => value.toLocaleString(t.locale, { maximumFractionDigits: digits });
  const size = (bytes: number) => (bytes < 1_000_000 ? `${number(bytes / 1000, 1)} kB` : `${number(bytes / 1_000_000, 1)} MB`);

  return (
    <LookupForm
      id="python-package"
      heading={t.heading}
      label={t.label}
      placeholder={t.placeholder}
      invalid={t.invalid}
      hint={t.hint}
      parse={parse}
      load={load}
    >
      {(data) =>
        data === 'unknown' ? (
          <p role="status">{t.unknown}</p>
        ) : (
          <div className="lookup-result">
            <h4>
              {data.name} {data.version}
            </h4>
            {data.summary && <p>{data.summary}</p>}
            {data.yanked && (
              <p className="lookup-warning">
                <strong>{t.yanked}</strong> {data.yankedReason}
              </p>
            )}
            <Facts
              items={[
                [t.published, data.published && new Date(data.published).toLocaleDateString(t.locale)],
                [t.license, data.license],
                [t.python, data.python],
                [t.dependencies, number(data.dependencies.length), data.optional > 0 ? t.optional(data.optional) : undefined],
                [t.size, data.size === null ? null : size(data.size)],
              ]}
            />
            {data.dependencies.length > 0 && (
              <p>
                <strong>{t.needs}</strong> {data.dependencies.join(', ')}
              </p>
            )}
            <h5>{t.security}</h5>
            <FlawList flaws={data.vulnerabilities} />
            <p>
              <a href={`https://pypi.org/project/${data.name}/${data.version}/`} target="_blank" rel="noreferrer">
                {t.page}
              </a>
            </p>
          </div>
        )
      }
    </LookupForm>
  );
}
