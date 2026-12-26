import { useLanguage } from '../../context/useLanguage';
import { getNpmPackage } from '../../services/publicData';
import { parsePackage, type Severity } from '../../utils/npmPackage';
import { RateChart } from '../mathfinance/RateChart';
import { Facts, LookupForm } from './LookupForm';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Pacote do npm',
    label: 'Nome do pacote',
    placeholder: 'Ex.: react ou lodash@4.17.15',
    invalid: 'Digite o nome de um pacote, como react ou @types/node. A versão é opcional: react@18.2.0.',
    unknown: 'Esse pacote ou essa versão não existe no npm.',
    deprecated: 'O autor não recomenda mais usar esta versão:',
    license: 'Licença',
    dependencies: 'Dependências diretas',
    size: 'Tamanho instalado',
    sizeDetail: 'sem contar as dependências',
    week: 'Downloads na última semana',
    chart: 'Downloads por semana no último ano. Use as setas para percorrer as semanas.',
    weekEnding: (date: string) => `semana até ${date}`,
    security: 'Falhas de segurança conhecidas',
    safe: 'Nenhuma conhecida nesta versão. As dependências não foram verificadas.',
    unchecked: 'Não foi possível verificar agora.',
    severities: {
      malicious: 'Código malicioso',
      critical: 'Crítica',
      high: 'Alta',
      moderate: 'Moderada',
      low: 'Baixa',
      unknown: 'Gravidade não informada',
    } satisfies Record<Severity, string>,
    page: 'Ver no npm',
    hint: 'Fontes: npm e OSV.dev, que recebem o nome do pacote. Os downloads incluem robôs e servidores, não só pessoas.',
  },
  en: {
    locale: 'en-US',
    heading: 'npm package',
    label: 'Package name',
    placeholder: 'E.g. react or lodash@4.17.15',
    invalid: 'Type the name of a package, such as react or @types/node. The version is optional: react@18.2.0.',
    unknown: 'This package or version does not exist on npm.',
    deprecated: 'The author no longer recommends this version:',
    license: 'License',
    dependencies: 'Direct dependencies',
    size: 'Installed size',
    sizeDetail: 'not counting the dependencies',
    week: 'Downloads in the last week',
    chart: 'Downloads per week over the last year. Use the arrow keys to move through the weeks.',
    weekEnding: (date: string) => `week ending ${date}`,
    security: 'Known security flaws',
    safe: 'None known in this version. The dependencies were not checked.',
    unchecked: 'Could not check right now.',
    severities: {
      malicious: 'Malicious code',
      critical: 'Critical',
      high: 'High',
      moderate: 'Moderate',
      low: 'Low',
      unknown: 'Severity not given',
    } satisfies Record<Severity, string>,
    page: 'See on npm',
    hint: 'Sources: npm and OSV.dev, which receive the name of the package. Downloads include bots and servers, not only people.',
  },
};

const parse = (text: string) => {
  const wanted = parsePackage(text);
  return wanted && `${wanted.name} ${wanted.version}`;
};
const load = (key: string) => {
  const [name, version] = key.split(' ');
  return getNpmPackage(name, version);
};

export function NpmPackageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const number = (value: number) => value.toLocaleString(t.locale);
  const compact = (value: number) => value.toLocaleString(t.locale, { notation: 'compact', maximumFractionDigits: 1 });
  const size = (bytes: number) =>
    bytes < 1_000_000
      ? `${(bytes / 1000).toLocaleString(t.locale, { maximumFractionDigits: 1 })} kB`
      : `${(bytes / 1_000_000).toLocaleString(t.locale, { maximumFractionDigits: 1 })} MB`;
  const date = (value: string) =>
    new Date(`${value}T00:00Z`).toLocaleDateString(t.locale, { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <LookupForm
      id="npm-package"
      heading={t.heading}
      label={t.label}
      placeholder={t.placeholder}
      invalid={t.invalid}
      hint={t.hint}
      parse={parse}
      load={load}
    >
      {(data, key) =>
        data === 'unknown' ? (
          <p role="status">{t.unknown}</p>
        ) : (
          <div className="lookup-result">
            <h4>
              {data.name} {data.version}
            </h4>
            {data.description && <p>{data.description}</p>}
            {data.deprecated && (
              <p className="lookup-warning">
                <strong>{t.deprecated}</strong> {data.deprecated}
              </p>
            )}
            <Facts
              items={[
                [t.license, data.license],
                [t.dependencies, number(data.dependencies)],
                [t.size, data.size === null ? null : size(data.size), t.sizeDetail],
                [t.week, data.downloads.length > 0 ? number(data.downloads[data.downloads.length - 1].value) : null],
              ]}
            />

            <h5>{t.security}</h5>
            {data.vulnerabilities === null ? (
              <p>{t.unchecked}</p>
            ) : data.vulnerabilities.length === 0 ? (
              <p>{t.safe}</p>
            ) : (
              <ul className="lookup-list">
                {data.vulnerabilities.map((item) => (
                  <li key={item.id}>
                    <strong>{t.severities[item.severity]}</strong>
                    {item.summary && `: ${item.summary}`}
                    <small>
                      <a href={`https://osv.dev/vulnerability/${encodeURIComponent(item.id)}`} target="_blank" rel="noreferrer">
                        {item.id}
                      </a>
                    </small>
                  </li>
                ))}
              </ul>
            )}

            {data.downloads.length > 1 && (
              <RateChart
                key={key}
                points={data.downloads}
                label={t.chart}
                formatValue={number}
                formatTick={compact}
                formatDate={date}
                describeDate={(value) => t.weekEnding(date(value))}
              />
            )}
            <p>
              <a href={`https://www.npmjs.com/package/${data.name}`} target="_blank" rel="noreferrer">
                {t.page}
              </a>
            </p>
          </div>
        )
      }
    </LookupForm>
  );
}
