import { useLanguage } from '../../context/useLanguage';
import { getDns } from '../../services/publicData';
import { RECORD_TYPES, type RecordType } from '../../utils/dnsRecords';
import { parseHostname } from '../../utils/hostname';
import { Facts, LookupForm } from './LookupForm';

const TEXT = {
  pt: {
    heading: 'Consulta de DNS',
    label: 'Domínio',
    placeholder: 'Ex.: exemplo.com.br',
    invalid: 'Digite um domínio, como exemplo.com.br.',
    unknown: 'Esse nome não existe no DNS. Confira se escreveu certo.',
    empty: 'O nome existe, mas não tem nenhum desses registros.',
    types: {
      A: 'Endereço IPv4 do site',
      AAAA: 'Endereço IPv6 do site',
      CNAME: 'Apelido de outro nome',
      MX: 'Servidores que recebem e-mail',
      NS: 'Servidores que respondem pelo DNS',
      TXT: 'Textos, como verificações e SPF',
    } satisfies Record<RecordType, string>,
    ttl: (seconds: number) => `Pode ficar guardado por ${seconds} s`,
    mail: 'Proteção contra e-mail falso',
    found: 'Tem',
    missing: 'Não tem',
    spf: 'Diz quais servidores podem enviar',
    dmarc: 'Diz o que fazer com e-mail falso',
    policies: { none: 'Tem, mas só observa', quarantine: 'Tem, manda para o spam', reject: 'Tem, recusa' },
    hint: 'Consulta feita pelo serviço de DNS da Cloudflare, que recebe o domínio digitado. Uma mudança recente pode demorar para aparecer.',
  },
  en: {
    heading: 'DNS lookup',
    label: 'Domain',
    placeholder: 'E.g. example.com',
    invalid: 'Type a domain, such as example.com.',
    unknown: 'This name does not exist in the DNS. Check the spelling.',
    empty: 'The name exists, but has none of these records.',
    types: {
      A: 'IPv4 address of the site',
      AAAA: 'IPv6 address of the site',
      CNAME: 'Alias of another name',
      MX: 'Servers that receive email',
      NS: 'Servers that answer for the DNS',
      TXT: 'Texts, such as verifications and SPF',
    } satisfies Record<RecordType, string>,
    ttl: (seconds: number) => `May be cached for ${seconds} s`,
    mail: 'Protection against fake email',
    found: 'Yes',
    missing: 'No',
    spf: 'Tells which servers may send',
    dmarc: 'Tells what to do with fake email',
    policies: { none: 'Yes, but only monitors', quarantine: 'Yes, sends to spam', reject: 'Yes, rejects' },
    hint: 'Looked up through the DNS service of Cloudflare, which receives the domain you type. A recent change may take a while to show up.',
  },
};

export function DnsForm() {
  const { language } = useLanguage();
  const t = TEXT[language];

  return (
    <LookupForm
      id="dns-domain"
      heading={t.heading}
      label={t.label}
      placeholder={t.placeholder}
      invalid={t.invalid}
      hint={t.hint}
      parse={parseHostname}
      load={getDns}
    >
      {(data, host) => {
        if (data === 'unknown') return <p role="status">{t.unknown}</p>;
        const types = (Object.keys(RECORD_TYPES) as RecordType[]).filter((type) => data.records[type].length > 0);
        return (
          <div className="lookup-result">
            <h4>{host}</h4>
            {types.length === 0 && <p>{t.empty}</p>}
            {data.mail && (
              <>
                <h5>{t.mail}</h5>
                <Facts
                  items={[
                    ['SPF', data.mail.spf ? t.found : t.missing, t.spf],
                    ['DMARC', data.mail.dmarc ? t.policies[data.mail.dmarc] : t.missing, t.dmarc],
                  ]}
                />
              </>
            )}
            {types.map((type) => (
              <section key={type}>
                <h5>
                  {type}: {t.types[type]}
                </h5>
                <ul className="lookup-list">
                  {data.records[type].map(({ value, ttl }) => (
                    <li key={value}>
                      <code>{value}</code>
                      <small>{t.ttl(ttl)}</small>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        );
      }}
    </LookupForm>
  );
}
