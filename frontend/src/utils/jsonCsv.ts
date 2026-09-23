export type ConversionResult = { ok: true; output: string } | { ok: false; error: string };

function csvEscape(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Converte um array de objetos JSON (só objetos "planos", sem aninhamento —
 * CSV não tem como representar estrutura) num CSV com cabeçalho — a união
 * das chaves de todos os objetos, na ordem em que aparecem primeiro. */
export function jsonToCsv(input: string): ConversionResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'JSON inválido' };
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return { ok: false, error: 'O JSON precisa ser um array de objetos, com pelo menos 1 item.' };
  }
  if (parsed.some((item) => typeof item !== 'object' || item === null || Array.isArray(item))) {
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
 * por vírgula, que quebraria com esses casos. */
function parseCsvRows(csv: string): string[][] {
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

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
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

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

/** Converte um CSV (com cabeçalho na primeira linha) num array de objetos JSON. */
export function csvToJson(input: string): ConversionResult {
  const rows = parseCsvRows(input.trim());
  if (rows.length === 0) {
    return { ok: false, error: 'CSV vazio.' };
  }

  const [headers, ...dataRows] = rows;
  const objects = dataRows.map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((header, index) => {
      obj[header] = row[index] ?? '';
    });
    return obj;
  });

  return { ok: true, output: JSON.stringify(objects, null, 2) };
}
