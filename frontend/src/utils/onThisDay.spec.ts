import { daysInMonth, parseOnThisDay } from './onThisDay';

describe('parseOnThisDay', () => {
  it('sorts from newest to oldest and builds the link', () => {
    const page = (title: string, source?: string) => ({ titles: { canonical: title }, thumbnail: source ? { source } : undefined });
    const events = parseOnThisDay(
      {
        events: [
          { text: 'Antigo', year: -44, pages: [page('Júlio_César', 'https://thumb.wikimedia.org/wikipedia/commons/a.jpg')] },
          { text: 'Novo', year: 2004, pages: [page('A/B?c', 'https://upload.wikimedia.org/wikipedia/en/poster.jpg')] },
          { text: 'Sem página', year: 1900, pages: [] },
          { text: ' ', year: 1 },
        ],
      },
      'pt',
      'events',
    );
    expect(events).toEqual([
      { text: 'Novo', year: 2004, url: 'https://pt.wikipedia.org/wiki/A%2FB%3Fc', thumbnail: null },
      { text: 'Sem página', year: 1900, url: null, thumbnail: null },
      { text: 'Antigo', year: -44, url: 'https://pt.wikipedia.org/wiki/J%C3%BAlio_C%C3%A9sar', thumbnail: 'https://thumb.wikimedia.org/wikipedia/commons/a.jpg' },
    ]);
  });

  it('keeps the order of observances, which have no year, and refuses another format', () => {
    const holidays = parseOnThisDay({ holidays: [{ text: 'A' }, { text: 'B' }] }, 'en', 'holidays');
    expect(holidays.map(({ text, year }) => [text, year])).toEqual([['A', null], ['B', null]]);
    expect(() => parseOnThisDay({ events: [] }, 'pt', 'births')).toThrow();
    expect(() => parseOnThisDay(null, 'pt', 'events')).toThrow();
  });
});

it('allows February 29', () => expect([2, 4, 12].map(daysInMonth)).toEqual([29, 30, 31]));
