export interface Book {
  title: string;
  authors: string[];
  /** Da edição mostrada. */
  publisher: string | null;
  year: number | null;
  pages: number | null;
  /** Da obra, em qualquer idioma. */
  firstYear: number | null;
  editions: number | null;
  /** Número da capa na Open Library. */
  cover: number | null;
  /** Página na Open Library. */
  url: string | null;
}

/** ISBN de 10 ou 13 dígitos, com o dígito verificador conferido, sempre em 13. */
export function parseIsbn(text: string): string | null {
  const isbn = text.replace(/[\s-]/g, '').toUpperCase();
  if (/^\d{9}[\dX]$/.test(isbn)) {
    const sum = [...isbn].reduce((total, digit, index) => total + (digit === 'X' ? 10 : Number(digit)) * (10 - index), 0);
    if (sum % 11 !== 0) return null;
    const body = `978${isbn.slice(0, 9)}`;
    return body + ((10 - (weigh(body) % 10)) % 10);
  }
  return /^97[89]\d{10}$/.test(isbn) && weigh(isbn) % 10 === 0 ? isbn : null;
}

const weigh = (digits: string) => [...digits].reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0);

/** "isbn:…" ou "text:…"; `null` para busca curta demais ou ISBN com erro. */
export function parseBookQuery(text: string): string | null {
  const compact = text.replace(/[\s-]/g, '');
  if (/^(\d{9}[\dXx]|\d{13})$/.test(compact)) {
    const isbn = parseIsbn(compact);
    return isbn && `isbn:${isbn}`;
  }
  // Estes sinais têm significado próprio na busca da Open Library.
  const words = text.replace(/[:"()[\]{}^~*?\\/+!&|]/g, ' ').replace(/\s+/g, ' ').trim();
  return words.length >= 2 && words.length <= 150 ? `text:${words}` : null;
}

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  edition_count?: number;
  cover_i?: number;
  editions?: { docs?: { key?: string; title?: string; cover_i?: number; publisher?: string[]; publish_date?: string[] }[] };
}

export const BOOK_FIELDS =
  'key,title,author_name,first_publish_year,edition_count,cover_i,editions,editions.key,editions.title,editions.cover_i,editions.publisher,editions.publish_date';

const yearIn = (text: unknown) => Number(/\b(1[4-9]|20)\d{2}\b/.exec(String(text ?? ''))?.[0]) || null;
const pageOf = (key: string | undefined) => (key && /^\/(works|books)\/OL\d+[WM]$/.test(key) ? `https://openlibrary.org${key}` : null);

/** `exact`: a busca foi por ISBN, então só vale a capa daquela edição. */
export function parseBooks(raw: unknown, exact = false): Book[] {
  const docs = (raw as { docs?: OpenLibraryDoc[] } | null)?.docs;
  if (!Array.isArray(docs)) throw new Error('Unexpected books response');
  return docs.flatMap((doc) => {
    const edition = doc.editions?.docs?.[0];
    const title = edition?.title ?? doc.title;
    if (!title) return [];
    return {
      title,
      authors: doc.author_name ?? [],
      publisher: edition?.publisher?.[0] ?? null,
      year: yearIn(edition?.publish_date?.[0]),
      pages: null,
      firstYear: doc.first_publish_year ?? null,
      editions: doc.edition_count ?? null,
      cover: edition?.cover_i ?? (exact ? null : doc.cover_i) ?? null,
      url: pageOf(edition?.key) ?? pageOf(doc.key),
    };
  });
}

/** Resposta da BrasilAPI, que consulta o registro de ISBN do Brasil. */
export function parseBrazilianBook(raw: unknown): Book | null {
  const { title, subtitle, authors, publisher, year, page_count: pages } = (raw ?? {}) as Record<string, unknown>;
  if (typeof title !== 'string' || !title.trim()) return null;
  const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null);
  return {
    title: [title.trim(), text(subtitle)].filter(Boolean).join(': '),
    authors: Array.isArray(authors) ? authors.filter((author): author is string => text(author) !== null) : [],
    publisher: text(publisher),
    year: yearIn(year),
    pages: typeof pages === 'number' && pages > 0 ? pages : null,
    firstYear: null,
    editions: null,
    cover: null,
    url: null,
  };
}

/** A mesma edição vista pelas duas fontes: a brasileira conhece melhor a
 * editora, o ano e as páginas; a Open Library, a obra e a capa. */
export function mergeBooks(world: Book | null, brazil: Book | null): Book | null {
  if (!world || !brazil) return world ?? brazil;
  return {
    ...world,
    authors: brazil.authors.length > 0 ? brazil.authors : world.authors,
    publisher: brazil.publisher ?? world.publisher,
    year: brazil.year ?? world.year,
    pages: brazil.pages,
  };
}
