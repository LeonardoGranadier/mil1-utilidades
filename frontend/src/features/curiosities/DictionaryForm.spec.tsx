import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DictionaryForm } from './DictionaryForm';

const fetchMock = vi.fn();
const speak = vi.fn();
let voices: { lang: string }[] = [];

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  speak.mockReset();
  voices = [{ lang: 'pt-BR' }, { lang: 'en-US' }];
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('speechSynthesis', { getVoices: () => voices, speak, cancel: vi.fn() });
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    text: string;
    constructor(text: string) {
      this.text = text;
    }
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

async function search(word: string) {
  render(<DictionaryForm />);
  await userEvent.type(screen.getByLabelText('Palavra ou expressão em inglês'), word);
  await userEvent.click(screen.getByRole('button', { name: 'Consultar' }));
}
const definitions = ['One.', 'Two.', 'Three.', 'Four.', 'Five.'].map((definition) => ({ definition, example: 'Run!' }));
const run = [{ word: 'run', phonetic: '/ɹʌn/', meanings: [{ partOfSpeech: 'verb', definitions, synonyms: ['dash'] }] }];

it('shows the meanings and reads the word aloud', async () => {
  fetchMock.mockResolvedValue(Response.json(run));
  await search('RUN');
  expect(await screen.findByText('Verbo')).toBeInTheDocument();
  expect(fetchMock.mock.calls[0][0]).toBe('https://api.dictionaryapi.dev/api/v2/entries/en/run');
  expect(screen.getByText('Ver mais 1 significado')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /Ouvir/ }));
  expect(speak.mock.calls[0][0]).toMatchObject({ text: 'run', lang: 'en-US', voice: { lang: 'en-US' } });
});

it('warns when the device has no English voice', async () => {
  voices = [{ lang: 'pt-BR' }];
  fetchMock.mockResolvedValue(Response.json(run));
  await search('run');
  await userEvent.click(await screen.findByRole('button', { name: /Ouvir/ }));
  expect(screen.getByRole('alert')).toHaveTextContent('não tem uma voz em inglês');
  expect(speak).not.toHaveBeenCalled();
});

it('tells an unknown word from an invalid one', async () => {
  fetchMock.mockResolvedValue(new Response('{}', { status: 404 }));
  await search('zzxxq');
  expect(await screen.findByText(/^Palavra não encontrada/)).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Palavra ou expressão em inglês'), '123');
  await userEvent.click(screen.getByRole('button', { name: 'Consultar' }));
  expect(screen.getByRole('alert')).toHaveTextContent('só com letras');
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
