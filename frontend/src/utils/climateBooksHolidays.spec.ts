import { mergeBooks, parseBookQuery, parseBooks, parseBrazilianBook, parseIsbn } from './books';
import { climatePeriod, parseClimate, parsePastDay } from './climate';
import { boilingPointAt, parseElevation, pressureAt } from './elevation';
import { holidayName, parseHolidayCountries, parseHolidays } from './worldHolidays';

describe('climate', () => {
  it('averages the months over the years', () => {
    const time: string[] = [];
    for (const year of [2023, 2024]) {
      for (let day = new Date(Date.UTC(year, 0, 1)); day.getUTCFullYear() === year; day.setUTCDate(day.getUTCDate() + 1)) {
        time.push(day.toISOString().slice(0, 10));
      }
    }
    const january = (date: string) => date.slice(5, 7) === '01';
    const months = parseClimate({
      daily: {
        time,
        temperature_2m_max: time.map((date) => (january(date) ? 30 : 20)),
        temperature_2m_min: time.map((date) => (date.startsWith('2023') ? 10 : 12)),
        // Em janeiro chove 2 mm por dia em 2023 e nada em 2024.
        precipitation_sum: time.map((date) => (january(date) && date.startsWith('2023') ? 2 : 0.5)),
      },
    });
    expect(months).toHaveLength(12);
    expect(months[0].max).toBe(30);
    expect(months[0].min).toBe(11);
    expect(months[0].rain).toBeCloseTo((31 * 2 + 31 * 0.5) / 2);
    expect(months[0].rainyDays).toBeCloseTo(15.5);
    expect(months[1].rain).toBeCloseTo((28 + 29) / 2 / 2);
    expect(months[5].rainyDays).toBe(0);
  });

  it('refuses an incomplete answer instead of showing a wrong average', () => {
    expect(() => parseClimate({ daily: { time: ['2024-01-01'], temperature_2m_max: [1], temperature_2m_min: [1], precipitation_sum: [1] } })).toThrow();
    expect(() => parseClimate({ error: true })).toThrow();
  });

  it('uses the last 10 full years', () => {
    expect(climatePeriod(new Date(2026, 11, 26))).toEqual([2016, 2025]);
  });

  it('reads a past day, and says when there is no data yet', () => {
    const day = { time: ['1990-07-10'], temperature_2m_max: [17.2], temperature_2m_min: [11.7], precipitation_sum: [2], weather_code: [53] };
    expect(parsePastDay({ daily: day })).toEqual({ min: 11.7, max: 17.2, rain: 2, wind: null, sky: 'drizzle' });
    expect(parsePastDay({ daily: { ...day, temperature_2m_max: [null] } })).toBeNull();
  });
});

describe('elevation', () => {
  it('matches the reference values of the standard atmosphere', () => {
    expect(pressureAt(0)).toBeCloseTo(1013.25);
    expect(pressureAt(1000)).toBeCloseTo(898.7, 0);
    expect(pressureAt(5000)).toBeCloseTo(540.2, 0);
    expect(boilingPointAt(0)).toBeCloseTo(100, 1);
    expect(boilingPointAt(8849)).toBeGreaterThan(69);
    expect(boilingPointAt(8849)).toBeLessThan(72);
  });

  it('reads places below sea level and refuses a missing value', () => {
    expect(parseElevation({ elevation: [-427] })).toBe(-427);
    expect(() => parseElevation({ elevation: [] })).toThrow();
  });
});

describe('world holidays', () => {
  it('keeps regional and optional days apart from the national ones', () => {
    const [epiphany, carnival, school] = parseHolidays([
      { date: '2027-02-09', name: 'Carnival', localName: 'Carnaval', types: ['Bank', 'Optional'], counties: null },
      { date: '2027-01-06', name: 'Epiphany', localName: 'Heilige Drei Könige', types: ['Public'], counties: ['DE-BW', 'DE-BY'] },
      { date: '2027-06-01', name: 'X', localName: 'X', types: ['School', 'Authorities'], counties: null },
    ]);
    expect(epiphany).toMatchObject({ kind: 'public', regions: ['BW', 'BY'] });
    expect(carnival).toMatchObject({ kind: 'bank', regions: [] });
    expect(school.kind).toBe('school');
  });

  it('translates the common names and keeps the others', () => {
    expect(holidayName('Good Friday', 'pt')).toBe('Sexta-feira Santa');
    expect(holidayName('Truman Day', 'pt')).toBe('Truman Day');
    expect(holidayName('Good Friday', 'en')).toBe('Good Friday');
    expect(parseHolidayCountries([{ countryCode: 'PT' }, { countryCode: '../x' }])).toEqual(['PT']);
  });
});

describe('books', () => {
  it('checks the digit of an ISBN and turns 10 digits into 13', () => {
    expect(parseIsbn('978-85-94318-60-2')).toBe('9788594318602');
    expect(parseIsbn('8535902775')).toBe('9788535902778');
    expect(parseIsbn('0-8044-2957-X')).toBe('9780804429573');
    expect(parseIsbn('9788594318603')).toBeNull();
    expect(parseIsbn('8535902776')).toBeNull();
  });

  it('tells a title from an ISBN', () => {
    expect(parseBookQuery('1984')).toBe('text:1984');
    expect(parseBookQuery(' o que é isso: "vida"? ')).toBe('text:o que é isso vida');
    expect(parseBookQuery('978 85 94318 60 2')).toBe('isbn:9788594318602');
    expect(parseBookQuery('9788594318603')).toBeNull();
    expect(parseBookQuery('?a')).toBeNull();
  });

  const docs = [
    {
      key: '/works/OL82563W', title: "Harry Potter and the Philosopher's Stone", author_name: ['J. K. Rowling'], first_publish_year: 1997,
      edition_count: 405, cover_i: 1,
      editions: { docs: [{ key: '/books/OL26784380M', title: 'Harry Potter e a Pedra Filosofal', publisher: ['Rocco'], publish_date: ['Mar 14, 2017'] }] },
    },
  ];

  it('prefers the edition in the language of the reader', () => {
    expect(parseBooks({ docs })[0]).toMatchObject({
      title: 'Harry Potter e a Pedra Filosofal', year: 2017, firstYear: 1997, cover: 1, url: 'https://openlibrary.org/books/OL26784380M',
    });
    expect(parseBooks({ docs: [{ title: 'X', key: '/evil' }] })[0].url).toBeNull();
  });

  it('never shows the cover of another edition for an ISBN', () => {
    expect(parseBooks({ docs }, true)[0].cover).toBeNull();
  });

  it('joins the two sources of an ISBN', () => {
    const brazil = parseBrazilianBook({ title: 'HARRY POTTER', authors: [], publisher: 'Editora Rocco ', year: null, page_count: 0 });
    expect(brazil).toMatchObject({ publisher: 'Editora Rocco', year: null, pages: null });
    expect(mergeBooks(parseBooks({ docs }, true)[0], brazil)).toMatchObject({
      title: 'Harry Potter e a Pedra Filosofal', authors: ['J. K. Rowling'], publisher: 'Editora Rocco', year: 2017,
    });
    expect(mergeBooks(null, brazil)?.title).toBe('HARRY POTTER');
    expect(parseBrazilianBook({ message: 'x' })).toBeNull();
  });
});
