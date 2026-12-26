import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getBooks } from '../../services/publicData';
import { parseBookQuery, type Book } from '../../utils/books';
import { Facts, LookupForm } from '../devtools/LookupForm';
import './books.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Livros e ISBN',
    label: 'Título, autor ou ISBN',
    placeholder: 'Ex.: Dom Casmurro ou 9788594318602',
    invalid: 'Digite ao menos 2 letras do título ou do autor. Se for um ISBN, confira os números: há um dígito errado.',
    none: 'Nenhum livro encontrado. Tente só o título ou só o sobrenome do autor.',
    noneIsbn: 'Esse ISBN é válido, mas não está nas bases consultadas. Procure pelo título.',
    cover: (title: string) => `Capa de ${title}`,
    unknownAuthor: 'Autor não informado',
    first: (year: number) => `Primeira publicação: ${year}`,
    editions: (count: string, one: boolean) => `${count} ${one ? 'edição' : 'edições'}`,
    author: 'Autor',
    publisher: 'Editora',
    year: 'Ano desta edição',
    pages: 'Páginas',
    firstYear: 'Primeira publicação',
    allEditions: 'Edições conhecidas',
    page: 'Ver na Open Library',
    source: 'Fontes:',
    hint: 'O que você digita é enviado à Open Library, que é mantida por voluntários e pode ter erros. Um ISBN também vai para a BrasilAPI, que consulta o registro brasileiro. Autores de outros alfabetos podem aparecer na escrita original.',
  },
  en: {
    locale: 'en-US',
    heading: 'Books and ISBN',
    label: 'Title, author or ISBN',
    placeholder: 'E.g. Dom Casmurro or 9788594318602',
    invalid: 'Enter at least 2 letters of the title or author. For an ISBN, check the numbers: one digit is wrong.',
    none: 'No books found. Try only the title or only the last name of the author.',
    noneIsbn: 'This ISBN is valid but is not in the databases searched. Search by title.',
    cover: (title: string) => `Cover of ${title}`,
    unknownAuthor: 'Author not listed',
    first: (year: number) => `First published: ${year}`,
    editions: (count: string, one: boolean) => `${count} ${one ? 'edition' : 'editions'}`,
    author: 'Author',
    publisher: 'Publisher',
    year: 'Year of this edition',
    pages: 'Pages',
    firstYear: 'First published',
    allEditions: 'Known editions',
    page: 'See on Open Library',
    source: 'Sources:',
    hint: 'What you type is sent to Open Library, which is kept by volunteers and may have mistakes. An ISBN is also sent to BrasilAPI, which checks the Brazilian registry. Authors from other alphabets may appear in the original script.',
  },
};

const load = (key: string) => {
  const language = key.slice(0, 2) as 'pt' | 'en';
  return getBooks(key.slice(3), language);
};

function Cover({ book }: { book: Book }) {
  const { language } = useLanguage();
  const [broken, setBroken] = useState(false);
  if (!book.cover || broken) {
    return (
      <span className="book-cover" aria-hidden="true">
        📕
      </span>
    );
  }
  return (
    <img
      className="book-cover"
      src={`https://covers.openlibrary.org/b/id/${book.cover}-M.jpg`}
      alt={TEXT[language].cover(book.title)}
      loading="lazy"
      onError={() => setBroken(true)}
      referrerPolicy="no-referrer"
    />
  );
}

export function BooksForm() {
  const { language } = useLanguage();
  const t = TEXT[language];

  const authors = (book: Book) => book.authors.slice(0, 3).join(', ') + (book.authors.length > 3 ? '…' : '');
  const count = (value: number) => value.toLocaleString(t.locale);

  return (
    <LookupForm
      id="books-query"
      heading={t.heading}
      label={t.label}
      placeholder={t.placeholder}
      invalid={t.invalid}
      hint={t.hint}
      parse={(text) => {
        const query = parseBookQuery(text);
        return query && `${language}:${query}`;
      }}
      load={load}
    >
      {(books, key) => {
        const exact = key.slice(3).startsWith('isbn:');
        if (books.length === 0) return <p role="status">{exact ? t.noneIsbn : t.none}</p>;
        const [book] = books;
        return (
          <div className="lookup-result">
            {exact ? (
              <>
                <div className="book-heading">
                  <Cover book={book} />
                  <h4>{book.title}</h4>
                </div>
                <Facts
                  items={[
                    [t.author, authors(book) || null],
                    [t.publisher, book.publisher],
                    [t.year, book.year],
                    [t.pages, book.pages],
                    [t.firstYear, book.firstYear],
                    [t.allEditions, book.editions && count(book.editions)],
                    ['ISBN', key.slice('pt:isbn:'.length)],
                  ]}
                />
                {book.url && (
                  <p>
                    <a href={book.url} target="_blank" rel="noreferrer">
                      {t.page}
                    </a>
                  </p>
                )}
              </>
            ) : (
              <ul className="book-list">
                {books.map((item, index) => (
                  <li key={index}>
                    <Cover book={item} />
                    <span>
                      <strong>
                        {item.url ? (
                          <a href={item.url} target="_blank" rel="noreferrer">
                            {item.title}
                          </a>
                        ) : (
                          item.title
                        )}
                      </strong>
                      <span>{authors(item) || t.unknownAuthor}</span>
                      <small>
                        {[item.firstYear && t.first(item.firstYear), item.editions && t.editions(count(item.editions), item.editions === 1)]
                          .filter(Boolean)
                          .join(' · ')}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p>
              {t.source}{' '}
              <a href="https://openlibrary.org/" target="_blank" rel="noreferrer">
                Open Library
              </a>
              {exact && (
                <>
                  {', '}
                  <a href="https://brasilapi.com.br/" target="_blank" rel="noreferrer">
                    BrasilAPI
                  </a>
                </>
              )}
            </p>
          </div>
        );
      }}
    </LookupForm>
  );
}
