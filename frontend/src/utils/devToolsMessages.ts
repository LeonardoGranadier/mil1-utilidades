import type { Language } from './i18n';

/** Mensagens dos utilitários de Dev Tools em inglês (ADR-127). Eles devolvem
 * o texto em português; a tela traduz ao mostrar. Assim a regex, que roda em
 * um Web Worker sem acesso ao idioma do site, segue o mesmo caminho. */
const MESSAGES_EN: Record<string, string> = {
  'Base64 inválido.': 'Invalid Base64.',
  'Não foi possível codificar.': 'Could not encode the text.',
  'O conteúdo não é texto (parece ser um arquivo, como imagem ou PDF), por isso não dá para mostrar aqui.':
    'The content is not text (it looks like a file, such as an image or PDF), so it cannot be shown here.',
  'Texto codificado inválido (sequência % malformada).': 'Invalid encoded text (malformed % sequence).',
  'O texto tem um caractere quebrado, como um emoji cortado ao meio.': 'The text has a broken character, such as an emoji cut in half.',
  'Valores de RGB devem estar entre 0 e 255.': 'RGB values must be between 0 and 255.',
  'Hue deve estar entre 0-360, saturação/luminosidade entre 0-100%.': 'Hue must be between 0 and 360, and saturation and lightness between 0 and 100%.',
  'Formato não reconhecido. Use HEX (#RRGGBB), rgb(r, g, b) ou hsl(h, s%, l%).': 'Format not recognized. Use HEX (#RRGGBB), rgb(r, g, b) or hsl(h, s%, l%).',
  'Com dia do mês e dia da semana preenchidos, o cron padrão roda quando qualquer um dos dois bate (todo dia do mês indicado e também todo dia da semana indicado), não só quando os dois coincidem.':
    'With both day of month and day of week set, standard cron runs when either one matches (every listed day of the month and also every listed day of the week), not only when both coincide.',
  'Essa data não existe no calendário: o agendamento nunca vai rodar.': 'This date does not exist in the calendar: the schedule will never run.',
  'Só existe em anos bissextos: o agendamento roda uma vez a cada 4 anos.': 'It only exists in leap years: the schedule runs once every 4 years.',
  'Um JWT tem 3 partes separadas por ponto (header.payload.assinatura).': 'A JWT has 3 parts separated by dots (header.payload.signature).',
  'Não foi possível decodificar — token corrompido ou não é um JWT.': 'Could not decode it: the token is damaged or is not a JWT.',
  'Não foi possível formatar o CSS.': 'Could not format the CSS.',
  'Não foi possível formatar o HTML.': 'Could not format the HTML.',
  'Não foi possível formatar o JavaScript.': 'Could not format the JavaScript.',
  'Não foi possível converter o Markdown.': 'Could not convert the Markdown.',
  'não foi possível ler.': 'could not be read.',
  'padrão não reconhecido.': 'pattern not recognized.',
  'formato não reconhecido.': 'format not recognized.',
  'SQL inválido — não foi possível formatar. Se a consulta usa recursos de um banco específico, escolha o dialeto.':
    'Invalid SQL: could not format it. If the query uses features of a specific database, choose the dialect.',
  'JSON inválido': 'Invalid JSON.',
  'O JSON precisa ser um array de objetos, com pelo menos 1 item.': 'The JSON must be an array of objects with at least 1 item.',
  'Todo item do array precisa ser um objeto (CSV não representa estrutura aninhada).': 'Every item in the array must be an object (CSV cannot represent nested structure).',
  'CSV vazio.': 'Empty CSV.',
  'Há aspas abertas que não fecham no CSV.': 'The CSV has an opening quote that is never closed.',
  'Digite um padrão.': 'Enter a pattern.',
  'Digite um número inteiro (timestamp Unix).': 'Enter a whole number (Unix timestamp).',
  'Timestamp fora do intervalo representável.': 'Timestamp outside the supported range.',
  'Use dd/mm/aaaa (ex.: 01/02/2024 14:30) ou ISO (ex.: 2024-02-01T14:30:00Z).': 'Use mm/dd/yyyy (e.g. 02/01/2024 14:30) or ISO (e.g. 2024-02-01T14:30:00Z).',
  'Data inválida.': 'Invalid date.',
  'YAML inválido — não foi possível converter.': 'Invalid YAML: could not convert it.',
  'JSON inválido — não foi possível converter.': 'Invalid JSON: could not convert it.',
};

const PATTERNS_EN: [RegExp, (...parts: string[]) => string][] = [
  [/^JSON inválido: (.*)$/s, (detail) => `Invalid JSON: ${toEnglish(detail)}`],
  [/^Regex inválida: (.*)$/s, (detail) => `Invalid regex: ${toEnglish(detail)}`],
  [/^Expressão cron inválida: (.*)$/s, (detail) => `Invalid cron expression: ${toEnglish(detail)}`],
  [/^YAML inválido na linha (\d+)\.$/, (line) => `Invalid YAML on line ${line}.`],
  [/^Cada texto pode ter no máximo (\d+) linhas\.$/, (count) => `Each text can have at most ${count} lines.`],
  [/^SQL inválido para (.*) — não foi possível formatar\.$/, (dialect) => `Invalid SQL for ${dialect === 'SQL padrão' ? 'standard SQL' : dialect}: could not format it.`],
  [/^A linha (\d+) tem (\d+) colunas, mas o cabeçalho tem (\d+)\.$/, (line, count, header) => `Line ${line} has ${count} columns, but the header has ${header}.`],
  [/^A coluna "(.*)" aparece mais de uma vez no cabeçalho\. Renomeie uma delas\.$/, (name) => `The column "${name}" appears more than once in the header. Rename one of them.`],
  [
    /^A regex demorou mais de (\d+) segundos e foi interrompida\./,
    (seconds) => `The regex took more than ${seconds} seconds and was stopped. Patterns such as (a+)+ can take an enormous time on some texts (catastrophic backtracking).`,
  ],
];

function toEnglish(message: string): string {
  if (Object.hasOwn(MESSAGES_EN, message)) return MESSAGES_EN[message];
  for (const [pattern, translate] of PATTERNS_EN) {
    const match = pattern.exec(message);
    if (match) return translate(...match.slice(1));
  }
  return message;
}

export function translateDevToolsMessage(language: Language, message: string): string {
  return language === 'en' ? toEnglish(message) : message;
}
