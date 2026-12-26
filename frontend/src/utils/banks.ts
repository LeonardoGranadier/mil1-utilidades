export interface Bank {
  /** Três números, como "001". */
  code: string;
  ispb: string;
  name: string;
}

/** Nomes que as pessoas usam e que não estão no nome oficial. */
const NICKNAMES: Record<string, string> = {
  '001': 'bb',
  '041': 'banrisul',
  '104': 'cef',
  '260': 'nubank',
  '290': 'pagbank',
  '655': 'bv',
};

/** Mostrados antes de qualquer busca. */
const COMMON = ['001', '033', '104', '237', '341', '260', '077', '336', '380', '323', '290', '208', '748', '756', '422'];

export function parseBanks(raw: unknown): Bank[] {
  if (!Array.isArray(raw)) throw new Error('Unexpected banks format');
  const banks = (raw as Record<string, unknown>[]).flatMap((row) =>
    // Sem código: sistemas do Banco Central, como o Selic, e outras instituições.
    typeof row?.code === 'number' && typeof row.ispb === 'string'
      ? [{ code: String(row.code).padStart(3, '0'), ispb: row.ispb, name: String(row.fullName || row.name || '') }]
      : [],
  );
  if (banks.length === 0) throw new Error('Empty banks list');
  return banks.sort((a, b) => a.code.localeCompare(b.code));
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Por nome, apelido, código ou ISPB. Sem busca, traz os mais conhecidos. */
export function searchBanks(banks: Bank[], query: string): Bank[] {
  const wanted = normalize(query);
  if (wanted === '') return COMMON.flatMap((code) => banks.filter((bank) => bank.code === code));
  if (/^\d+$/.test(wanted)) {
    // "1" e "001" são o Banco do Brasil; a partir de 4 números, é ISPB.
    return wanted.length <= 3
      ? banks.filter(({ code }) => code === wanted.padStart(3, '0'))
      : banks.filter(({ ispb }) => ispb.startsWith(wanted));
  }
  const words = wanted.split(' ');
  const starts = (text: string, word: string) => text.startsWith(word) || text.includes(` ${word}`);
  return banks
    .map((bank) => {
      const text = `${normalize(bank.name)} ${NICKNAMES[bank.code] ?? ''}`;
      const exact = NICKNAMES[bank.code] === wanted;
      const known = COMMON.includes(bank.code);
      return { bank, rank: !words.every((word) => starts(text, word)) ? -1 : exact ? 2 : known ? 1 : 0 };
    })
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => b.rank - a.rank)
    .map(({ bank }) => bank);
}
