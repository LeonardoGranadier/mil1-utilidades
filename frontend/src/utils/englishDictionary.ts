export interface WordMeaning {
  /** Classe da palavra, em inglês ("noun"). */
  part: string;
  definitions: { text: string; example: string }[];
  synonyms: string[];
}

export interface WordEntry {
  word: string;
  phonetic: string;
  meanings: WordMeaning[];
  source: string;
}

/** A palavra ou expressão pronta para consulta, ou `null` se não serve. */
export function parseEnglishWord(text: string): string | null {
  const word = text.trim().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase();
  return /^\p{L}[\p{L}' -]{0,49}$/u.test(word) ? word : null;
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const list = (value: unknown) => (Array.isArray(value) ? (value as Record<string, unknown>[]) : []);

export function parseWordEntries(raw: unknown): WordEntry[] {
  if (!Array.isArray(raw)) throw new Error('Unexpected dictionary format');
  return list(raw)
    .map((entry) => {
      // A fonte repete a mesma classe várias vezes ("china" tem 9 "noun").
      const byPart = new Map<string, WordMeaning>();
      for (const raw of list(entry.meanings)) {
        const part = text(raw.partOfSpeech);
        const meaning = byPart.get(part) ?? { part, definitions: [], synonyms: [] };
        byPart.set(part, meaning);
        for (const item of list(raw.definitions)) {
          const definition = text(item.definition);
          if (definition) meaning.definitions.push({ text: definition, example: text(item.example) });
        }
        const synonyms = (Array.isArray(raw.synonyms) ? raw.synonyms : []).map(text).filter(Boolean);
        meaning.synonyms = [...new Set([...meaning.synonyms, ...synonyms])];
      }
      const word = text(entry.word);
      return {
        word,
        // Todas: a primeira às vezes é a regional ("run" começa por /ɹʊn/).
        phonetic: [...new Set([text(entry.phonetic), ...list(entry.phonetics).map((item) => text(item.text))].filter(Boolean))].join(' · '),
        meanings: [...byPart.values()].filter(({ definitions }) => definitions.length > 0),
        source: `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}`,
      };
    })
    .filter(({ word, meanings }) => word && meanings.length > 0);
}
