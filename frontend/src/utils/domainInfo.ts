export interface DomainInfo {
  name: string;
  registered: string | null;
  updated: string | null;
  expires: string | null;
  registrar: string | null;
  nameservers: string[];
  dnssec: boolean | null;
}

/** Servidor de consulta (RDAP) do final do domínio, pela lista da IANA. */
export function rdapServer(list: unknown, host: string): string | null {
  const ending = host.slice(host.lastIndexOf('.') + 1);
  const { services } = (list ?? {}) as { services?: unknown };
  if (!Array.isArray(services)) throw new Error('Unexpected RDAP list');
  const found = (services as [string[], string[]][]).find(([endings]) => endings.includes(ending));
  const url = found?.[1].find((candidate) => candidate.startsWith('https://'));
  return url ? url.replace(/\/*$/, '/') : null;
}

/** O nome e, se não for achado, os de cima: `www.exemplo.com`, `exemplo.com`. */
export function domainCandidates(host: string): string[] {
  const labels = host.split('.');
  return labels.slice(0, -1).map((_, index) => labels.slice(index).join('.')).slice(-3);
}

/** O dono do domínio também vem na resposta, mas é descartado: pode ser o nome
 * de uma pessoa (ADR-116). */
export function parseDomain(raw: unknown): DomainInfo | null {
  const answer = raw as {
    objectClassName?: unknown;
    ldhName?: unknown;
    events?: { eventAction?: string; eventDate?: string }[];
    entities?: { roles?: string[]; vcardArray?: [string, unknown[][]] }[];
    nameservers?: { ldhName?: unknown }[];
    secureDNS?: { delegationSigned?: unknown };
  } | null;
  if (answer?.objectClassName !== 'domain' || typeof answer.ldhName !== 'string') throw new Error('Unexpected domain format');
  const date = (action: string) => {
    const value = answer.events?.find(({ eventAction }) => eventAction === action)?.eventDate;
    return value && !Number.isNaN(Date.parse(value)) ? value : null;
  };
  const nameservers = (answer.nameservers ?? []).flatMap(({ ldhName }) => (typeof ldhName === 'string' ? [ldhName.toLowerCase()] : []));
  const registered = date('registration');
  // "com.br" responde, mas é uma categoria, não um domínio de alguém.
  if (!registered && nameservers.length === 0) return null;
  const registrar = answer.entities
    ?.find(({ roles }) => roles?.includes('registrar'))
    ?.vcardArray?.[1]?.find(([field]) => field === 'fn')?.[3];
  return {
    name: answer.ldhName.toLowerCase(),
    registered,
    updated: date('last changed'),
    expires: date('expiration'),
    registrar: typeof registrar === 'string' && registrar ? registrar : null,
    nameservers,
    dnssec: typeof answer.secureDNS?.delegationSigned === 'boolean' ? answer.secureDNS.delegationSigned : null,
  };
}
