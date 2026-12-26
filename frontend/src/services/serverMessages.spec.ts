import { translateServerMessage } from './serverMessages';

afterEach(() => localStorage.clear());

it('keeps Portuguese messages on the Portuguese site', () => {
  expect(translateServerMessage('Envie um arquivo.')).toBe('Envie um arquivo.');
});

it.each([
  ['Envie um arquivo.', 'Send a file.'],
  ['Página 9 não existe neste PDF (ele tem 1 página).', 'Page 9 does not exist in this PDF (it has 1 page).'],
  ['Grupo 2 ("2-9"): Página 9 não existe neste PDF (ele tem 3 páginas).', 'Group 2 ("2-9"): Page 9 does not exist in this PDF (it has 3 pages).'],
  ['O arquivo passa do limite de 20 MB desta ferramenta.', "The file is over this tool's 20 MB limit."],
  ['Mensagem que ninguém traduziu.', 'Mensagem que ninguém traduziu.'],
])('translates "%s" on the English site', (message, english) => {
  localStorage.setItem('mil1:language', 'en');
  expect(translateServerMessage(message)).toBe(english);
});
