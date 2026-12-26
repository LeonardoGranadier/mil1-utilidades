export const RECORD_TYPES = { A: 1, AAAA: 28, CNAME: 5, MX: 15, NS: 2, TXT: 16 } as const;
export type RecordType = keyof typeof RECORD_TYPES;

export interface DnsRecord {
  value: string;
  /** Segundos que a resposta pode ficar guardada. */
  ttl: number;
}

export interface DnsReport {
  records: Record<RecordType, DnsRecord[]>;
  /** `null` quando o domínio não recebe e-mail. */
  mail: { spf: boolean; dmarc: 'none' | 'quarantine' | 'reject' | null } | null;
}

/** Registros de um tipo, ou `'missing'` se o nome não existe. */
export function parseDnsAnswer(raw: unknown, type: RecordType): DnsRecord[] | 'missing' {
  const { Status: status, Answer: answer } = (raw ?? {}) as { Status?: unknown; Answer?: unknown };
  if (status === 3) return 'missing';
  if (status !== 0) throw new Error(`DNS status ${String(status)}`);
  if (!Array.isArray(answer)) return [];
  return (answer as Record<string, unknown>[]).flatMap((row) => {
    // Um CNAME no caminho vem junto na resposta de A.
    if (row.type !== RECORD_TYPES[type] || typeof row.data !== 'string') return [];
    const value =
      type === 'TXT'
        ? // Texto longo vem partido: "parte 1" "parte 2".
          row.data.replace(/^"|"$/g, '').replace(/" "/g, '')
        : row.data === '.' ? row.data : row.data.replace(/(?<=[^\s.])\.$/, '');
    return [{ value, ttl: Number(row.TTL) || 0 }];
  });
}

export function readMail(mx: DnsRecord[], txt: DnsRecord[], dmarc: DnsRecord[]): DnsReport['mail'] {
  // "0 ." é o aviso oficial de que o domínio não recebe e-mail.
  if (!mx.some(({ value }) => !/^\d+ \.$/.test(value))) return null;
  const policy = dmarc.map(({ value }) => /^v=DMARC1\b.*?;\s*p=(none|quarantine|reject)\b/i.exec(value)?.[1]).find(Boolean);
  return {
    spf: txt.some(({ value }) => /^v=spf1(\s|$)/i.test(value)),
    dmarc: (policy?.toLowerCase() as 'none' | 'quarantine' | 'reject' | undefined) ?? null,
  };
}
