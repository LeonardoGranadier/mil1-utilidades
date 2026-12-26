import { useLanguage } from '../../context/useLanguage';
import type { Severity, Vulnerability } from '../../utils/npmPackage';

const TEXT = {
  pt: {
    safe: 'Nenhuma conhecida nesta versão. As dependências não foram verificadas.',
    unchecked: 'Não foi possível verificar agora.',
    fixed: (version: string) => `corrigida na ${version}`,
    severities: {
      malicious: 'Código malicioso',
      critical: 'Crítica',
      high: 'Alta',
      moderate: 'Moderada',
      low: 'Baixa',
      unknown: 'Gravidade não informada',
    } satisfies Record<Severity, string>,
  },
  en: {
    safe: 'None known in this version. The dependencies were not checked.',
    unchecked: 'Could not check right now.',
    fixed: (version: string) => `fixed in ${version}`,
    severities: {
      malicious: 'Malicious code',
      critical: 'Critical',
      high: 'High',
      moderate: 'Moderate',
      low: 'Low',
      unknown: 'Severity not given',
    } satisfies Record<Severity, string>,
  },
};

/** Falhas de uma versão; `null` quando não deu para consultar. */
export function FlawList({ flaws }: { flaws: Vulnerability[] | null }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  if (flaws === null) return <p>{t.unchecked}</p>;
  if (flaws.length === 0) return <p>{t.safe}</p>;
  return (
    <ul className="lookup-list">
      {flaws.map((item) => (
        <li key={item.id}>
          <strong>{t.severities[item.severity]}</strong>
          {item.summary && `: ${item.summary}`}
          <small>
            <a href={`https://osv.dev/vulnerability/${encodeURIComponent(item.id)}`} target="_blank" rel="noreferrer">
              {item.id}
            </a>
            {item.fixed && `, ${t.fixed(item.fixed)}`}
          </small>
        </li>
      ))}
    </ul>
  );
}
