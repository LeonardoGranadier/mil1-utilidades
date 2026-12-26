import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getDomain } from '../../services/publicData';
import { parseHostname } from '../../utils/hostname';
import { Facts, LookupForm } from './LookupForm';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Dados de um domínio',
    label: 'Domínio',
    placeholder: 'Ex.: exemplo.com.br',
    invalid: 'Digite um domínio, como exemplo.com.br.',
    unknown: 'Esse domínio não está registrado. Pode estar livre, mas confirme em uma empresa de registro: alguns nomes são reservados.',
    unsupported: 'Esse final de domínio não oferece a consulta pública usada aqui. Acontece com .io, .co e .me, por exemplo.',
    registered: 'Registrado em',
    updated: 'Última alteração',
    expires: 'Vence em',
    inDays: (days: number) => (days < 0 ? 'vencido' : days === 0 ? 'hoje' : days === 1 ? 'falta 1 dia' : `faltam ${days.toLocaleString('pt-BR')} dias`),
    age: (years: number) => (years < 1 ? 'há menos de 1 ano' : years === 1 ? 'há 1 ano' : `há ${years} anos`),
    registrar: 'Empresa de registro',
    dnssec: 'DNSSEC (respostas assinadas)',
    yes: 'Sim',
    no: 'Não',
    servers: 'Servidores de DNS',
    hint: 'Dados do registro oficial de cada final (RDAP), que recebe o domínio digitado. O nome do dono não é mostrado, para proteger a privacidade das pessoas.',
  },
  en: {
    locale: 'en-US',
    heading: 'Domain details',
    label: 'Domain',
    placeholder: 'E.g. example.com',
    invalid: 'Type a domain, such as example.com.',
    unknown: 'This domain is not registered. It may be available, but confirm with a registrar: some names are reserved.',
    unsupported: 'This domain ending does not offer the public lookup used here. It happens with .io, .co and .me, for example.',
    registered: 'Registered on',
    updated: 'Last changed',
    expires: 'Expires on',
    inDays: (days: number) => (days < 0 ? 'expired' : days === 0 ? 'today' : days === 1 ? '1 day left' : `${days.toLocaleString('en-US')} days left`),
    age: (years: number) => (years < 1 ? 'less than 1 year ago' : years === 1 ? '1 year ago' : `${years} years ago`),
    registrar: 'Registrar',
    dnssec: 'DNSSEC (signed answers)',
    yes: 'Yes',
    no: 'No',
    servers: 'DNS servers',
    hint: 'Data from the official registry of each ending (RDAP), which receives the domain you type. The name of the owner is not shown, to protect the privacy of people.',
  },
};

const DAY = 86_400_000;

export function DomainForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [now] = useState(() => Date.now());
  const date = (value: string | null) => value && new Date(value).toLocaleDateString(t.locale, { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <LookupForm
      id="domain-name"
      heading={t.heading}
      label={t.label}
      placeholder={t.placeholder}
      invalid={t.invalid}
      hint={t.hint}
      parse={parseHostname}
      load={getDomain}
    >
      {(data) =>
        typeof data === 'string' ? (
          <p role="status">{t[data]}</p>
        ) : (
          <div className="lookup-result">
            <h4>{data.name}</h4>
            <Facts
              items={[
                [t.registered, date(data.registered), data.registered ? t.age(Math.floor((now - Date.parse(data.registered)) / (365.25 * DAY))) : undefined],
                [t.expires, date(data.expires), data.expires ? t.inDays(Math.floor((Date.parse(data.expires) - now) / DAY)) : undefined],
                [t.updated, date(data.updated)],
                [t.registrar, data.registrar],
                [t.dnssec, data.dnssec === null ? null : data.dnssec ? t.yes : t.no],
              ]}
            />
            {data.nameservers.length > 0 && (
              <>
                <h5>{t.servers}</h5>
                <ul className="lookup-list">
                  {data.nameservers.map((server) => (
                    <li key={server}>
                      <code>{server}</code>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )
      }
    </LookupForm>
  );
}
