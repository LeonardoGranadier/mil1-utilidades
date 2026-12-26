interface RawJson {
  rawJSON?: (text: string) => unknown;
  isRawJSON?: (value: unknown) => boolean;
}
const rawJson = JSON as RawJson;

/** `JSON.parse` que guarda o texto do número quando ele mudaria:
 * 12345678901234567890 virava 12345678901234567000, e 1.10 virava 1.1
 * (ADR-127). Navegador antigo, sem `JSON.rawJSON`, lê como antes. */
function parseJsonKeepingNumbers(input: string): unknown {
  const keepNumber = (_key: string, value: unknown, context?: { source?: string }) =>
    typeof value === 'number' && rawJson.rawJSON && context?.source !== undefined && String(value) !== context.source
      ? rawJson.rawJSON(context.source)
      : value;
  return JSON.parse(input, keepNumber);
}

export type ConversionResult = { ok: true; output: string } | { ok: false; error: string };

function csvEscape(value: unknown): string {
  // Objeto e array viram texto JSON: `String()` dava "[object Object]" e
  // perdia o conteúdo (ADR-089).
  const text = value === null || value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
  // `\r` sozinho também quebra a linha na leitura, então vai entre aspas.
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Converte um array de objetos JSON num CSV com cabeçalho. CSV não tem
 * estrutura: valor aninhado (objeto ou array) vira o texto JSON dele numa
 * célula — a união
 * das chaves de todos os objetos, na ordem em que aparecem primeiro. */
export function jsonToCsv(input: string): ConversionResult {
  let parsed: unknown;
  try {
    parsed = parseJsonKeepingNumbers(input);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'JSON inválido' };
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return { ok: false, error: 'O JSON precisa ser um array de objetos, com pelo menos 1 item.' };
  }
  if (parsed.some((item) => typeof item !== 'object' || item === null || Array.isArray(item) || rawJson.isRawJSON?.(item))) {
    return { ok: false, error: 'Todo item do array precisa ser um objeto (CSV não representa estrutura aninhada).' };
  }

  const headers: string[] = [];
  for (const item of parsed as Record<string, unknown>[]) {
    for (const key of Object.keys(item)) {
      if (!headers.includes(key)) headers.push(key);
    }
  }

  const lines = [headers.map(csvEscape).join(',')];
  for (const item of parsed as Record<string, unknown>[]) {
    lines.push(headers.map((header) => csvEscape(item[header])).join(','));
  }

  return { ok: true, output: lines.join('\n') };
}

/** Parser de CSV com suporte a campos entre aspas (vírgula/quebra de linha/
 * aspas escapadas `""` dentro do campo) — não usa regex simples de split
 * por vírgula, que quebraria com esses casos. Aspas só abrem um campo no
 * começo dele: em `TV 32",100`, elas são texto (ADR-127). `null` se as
 * aspas abertas não fecham. */
function parseCsvRows(csv: string, separator: string): string[][] | null {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];

    if (inQuotes) {
      if (char === '"' && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"' && field === '') {
      inQuotes = true;
    } else if (char === separator) {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && csv[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  if (inQuotes) return null;

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

const SEPARATORS = [',', ';', '\t'];

/** Escolhe o separador pelo cabeçalho: o que mais aparece fora de aspas, e
 * vírgula no empate. O Excel em português salva CSV com ";", porque a
 * vírgula é o decimal; antes, tudo virava uma coluna só (ADR-089). */
function detectSeparator(csv: string): string {
  const counts = new Map(SEPARATORS.map((separator) => [separator, 0]));
  let inQuotes = false;
  for (const char of csv) {
    if (char === '"') inQuotes = !inQuotes;
    else if (!inQuotes && (char === '\n' || char === '\r')) break;
    else if (!inQuotes && counts.has(char)) counts.set(char, counts.get(char)! + 1);
  }
  return SEPARATORS.reduce((best, separator) => (counts.get(separator)! > counts.get(best)! ? separator : best));
}

/** Converte um CSV (com cabeçalho na primeira linha) num array de objetos
 * JSON. Separador detectado: vírgula, ponto e vírgula ou tab. */
export function csvToJson(input: string): ConversionResult {
  // Só espaços e quebras de linha das pontas: um tab no começo é uma coluna vazia.
  const trimmed = input.replace(/^\uFEFF?[\r\n ]*|[\r\n ]+$/g, '');
  const rows = parseCsvRows(trimmed, detectSeparator(trimmed));
  if (rows === null) {
    return { ok: false, error: 'Há aspas abertas que não fecham no CSV.' };
  }
  if (rows.length === 0 || trimmed.trim() === '') {
    return { ok: false, error: 'CSV vazio.' };
  }

  const [headers, ...dataRows] = rows;
  // Coluna repetida: a segunda apagava a primeira sem aviso (ADR-127).
  const repeated = headers.find((header, index) => header !== '' && headers.indexOf(header) !== index);
  if (repeated !== undefined) {
    return { ok: false, error: `A coluna "${repeated}" aparece mais de uma vez no cabeçalho. Renomeie uma delas.` };
  }
  // Coluna a mais era descartada sem aviso. Linha com colunas a menos
  // continua aceita (as que faltam ficam vazias), como em planilhas.
  const longRow = dataRows.findIndex((row) => row.length > headers.length);
  if (longRow !== -1) {
    return {
      ok: false,
      error: `A linha ${longRow + 2} tem ${dataRows[longRow].length} colunas, mas o cabeçalho tem ${headers.length}.`,
    };
  }
  const objects = dataRows.map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((header, index) => {
      obj[header] = row[index] ?? '';
    });
    return obj;
  });

  return { ok: true, output: JSON.stringify(objects, null, 2) };
}
