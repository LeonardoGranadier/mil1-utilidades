import { parseEnglishWord, parseWordEntries } from './englishDictionary';

it('accepts words and phrases, and refuses the rest', () => {
  expect(parseEnglishWord('  Look   UP ')).toBe('look up');
  expect(parseEnglishWord('don’t')).toBe("don't");
  expect(parseEnglishWord('naïve')).toBe('naïve');
  expect(['', '  ', '123', 'a/../b', '<b>', 'a'.repeat(51)].map(parseEnglishWord)).toEqual(Array(6).fill(null));
});

it('joins repeated word classes and tolerates missing fields', () => {
  const definition = (text: string, example?: string) => ({ definition: text, example, synonyms: [] });
  expect(
    parseWordEntries([
      {
        word: 'china',
        phonetics: [{ audio: 'x' }, { text: '/a/' }, { text: '/b/' }, { text: '/a/' }],
        meanings: [
          { partOfSpeech: 'noun', definitions: [definition('Porcelain.', 'Fine china.')], synonyms: ['porcelain'] },
          { partOfSpeech: 'verb', definitions: [] },
          { partOfSpeech: 'noun', definitions: [definition('Tableware.')], synonyms: ['porcelain', 'crockery'] },
        ],
      },
      { word: 'empty', meanings: [] },
    ]),
  ).toEqual([
    {
      word: 'china',
      phonetic: '/a/ · /b/',
      meanings: [
        {
          part: 'noun',
          definitions: [{ text: 'Porcelain.', example: 'Fine china.' }, { text: 'Tableware.', example: '' }],
          synonyms: ['porcelain', 'crockery'],
        },
      ],
      source: 'https://en.wiktionary.org/wiki/china',
    },
  ]);
  expect(() => parseWordEntries({ title: 'x' })).toThrow();
});
