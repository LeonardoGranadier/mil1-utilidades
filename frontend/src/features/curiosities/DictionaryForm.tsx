import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getWordEntries } from '../../services/publicData';
import { parseEnglishWord, type WordMeaning } from '../../utils/englishDictionary';
import { LookupForm } from '../devtools/LookupForm';

const TEXT = {
  pt: {
    heading: 'Dicionário de inglês',
    label: 'Palavra ou expressão em inglês',
    placeholder: 'Ex.: improve',
    invalid: 'Digite uma palavra em inglês, só com letras.',
    none: 'Palavra não encontrada. Confira a escrita e procure em inglês, na forma básica (go, e não went).',
    listen: '🔊 Ouvir',
    listenFailed: 'Seu aparelho não tem uma voz em inglês para ler a palavra.',
    example: 'Exemplo:',
    synonyms: 'Sinônimos:',
    more: (count: number) => (count === 1 ? 'Ver mais 1 significado' : `Ver mais ${count} significados`),
    parts: {
      noun: 'Substantivo', verb: 'Verbo', adjective: 'Adjetivo', adverb: 'Advérbio', pronoun: 'Pronome', preposition: 'Preposição',
      conjunction: 'Conjunção', interjection: 'Interjeição', determiner: 'Determinante', article: 'Artigo', numeral: 'Numeral',
      'proper noun': 'Nome próprio', prefix: 'Prefixo', suffix: 'Sufixo', phrase: 'Expressão',
    } as Record<string, string>,
    source: 'Fonte:',
    hint: 'As definições são em inglês. A palavra que você digita é enviada ao dictionaryapi.dev, um serviço gratuito que usa o Wikcionário. A leitura em voz alta usa a voz do seu aparelho ou navegador.',
  },
  en: {
    heading: 'English dictionary',
    label: 'English word or phrase',
    placeholder: 'E.g. improve',
    invalid: 'Enter an English word, letters only.',
    none: 'Word not found. Check the spelling and use the base form (go, not went).',
    listen: '🔊 Listen',
    listenFailed: 'Your device has no English voice to read the word.',
    example: 'Example:',
    synonyms: 'Synonyms:',
    more: (count: number) => (count === 1 ? 'Show 1 more meaning' : `Show ${count} more meanings`),
    parts: {} as Record<string, string>,
    source: 'Source:',
    hint: 'The word you type is sent to dictionaryapi.dev, a free service based on Wiktionary. Reading aloud uses the voice of your device or browser.',
  },
};

const FIRST_DEFINITIONS = 4;
const capitalize = (part: string) => part.charAt(0).toUpperCase() + part.slice(1);

/** Os arquivos de áudio do serviço respondem 403 (visto em 2026-12-26), então
 * quem lê é o aparelho. */
function ListenButton({ word }: { word: string }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [failed, setFailed] = useState(false);
  const supported = 'speechSynthesis' in window;

  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!supported) return null;

  function listen() {
    setFailed(false);
    const voices = speechSynthesis.getVoices();
    const english = voices.filter(({ lang }) => /^en\b/i.test(lang));
    // Lista vazia pode ser só o navegador ainda carregando as vozes.
    if (voices.length > 0 && english.length === 0) {
      setFailed(true);
      return;
    }
    const speech = new SpeechSynthesisUtterance(word);
    speech.lang = 'en-US';
    speech.voice = english.find(({ lang }) => /^en[-_]US$/i.test(lang)) ?? english[0] ?? null;
    speech.rate = 0.9;
    speech.onerror = ({ error }) => {
      if (error !== 'canceled' && error !== 'interrupted') setFailed(true);
    };
    speechSynthesis.cancel();
    speechSynthesis.speak(speech);
  }

  return (
    <>
      <div className="devtools-actions">
        <button type="button" onClick={listen}>
          {t.listen}
        </button>
      </div>
      {failed && (
        <p className="error" role="alert">
          {t.listenFailed}
        </p>
      )}
    </>
  );
}

function Meaning({ meaning }: { meaning: WordMeaning }) {
  const { language } = useLanguage();
  const t = TEXT[language];
  const items = (definitions: WordMeaning['definitions']) => (
    <ul className="lookup-list" lang="en">
      {definitions.map(({ text, example }, index) => (
        <li key={index}>
          {text}
          {example && (
            <small>
              <span lang={language === 'pt' ? 'pt-BR' : 'en'}>{t.example}</span> {example}
            </small>
          )}
        </li>
      ))}
    </ul>
  );
  const more = meaning.definitions.slice(FIRST_DEFINITIONS);

  return (
    <>
      <h5>{t.parts[meaning.part] ?? capitalize(meaning.part)}</h5>
      {items(meaning.definitions.slice(0, FIRST_DEFINITIONS))}
      {more.length > 0 && (
        <details>
          <summary>{t.more(more.length)}</summary>
          {items(more)}
        </details>
      )}
      {meaning.synonyms.length > 0 && (
        <p>
          <strong>{t.synonyms}</strong> <span lang="en">{meaning.synonyms.slice(0, 8).join(', ')}</span>
        </p>
      )}
    </>
  );
}

export function DictionaryForm() {
  const { language } = useLanguage();
  const t = TEXT[language];

  return (
    <LookupForm
      id="dictionary-word"
      heading={t.heading}
      label={t.label}
      placeholder={t.placeholder}
      invalid={t.invalid}
      hint={t.hint}
      parse={parseEnglishWord}
      load={getWordEntries}
    >
      {(entries, key) =>
        entries.length === 0 ? (
          <p role="status">{t.none}</p>
        ) : (
          <div className="lookup-result" key={key}>
            <h4 lang="en">{entries[0].word}</h4>
            {entries[0].phonetic && <p lang="en">{entries[0].phonetic}</p>}
            <ListenButton word={entries[0].word} />
            {entries.map((entry, index) => entry.meanings.map((meaning) => <Meaning key={`${index}-${meaning.part}`} meaning={meaning} />))}
            <p>
              {t.source}{' '}
              <a href={entries[0].source} target="_blank" rel="noreferrer">
                Wiktionary
              </a>{' '}
              (CC BY-SA 3.0)
            </p>
          </div>
        )
      }
    </LookupForm>
  );
}
