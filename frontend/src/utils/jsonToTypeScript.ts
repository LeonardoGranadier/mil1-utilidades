export type JsonToTypeScriptResult = { ok: true; output: string } | { ok: false; line: number; column: number };

const IDENTIFIER = /^[\p{L}_$][\p{L}\p{N}_$]*$/u;

/** "itens do pedido" → "ItensDoPedido". */
export function toTypeName(text: string): string {
  const name = text
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');
  if (!name) return 'Item';
  return /^\p{N}/u.test(name) ? `_${name}` : name;
}

/** Nome do item de uma lista: "Produtos" → "Produto", "Itens" → "Item". */
export function singular(name: string): string {
  if (/ens$/i.test(name)) return `${name.slice(0, -3)}em`;
  if (/s$/i.test(name) && name.length > 2) return name.slice(0, -1);
  return `${name}Item`;
}

function generate(value: unknown, rootName: string): string {
  const declarations: string[] = [];
  const usedNames = new Set<string>();

  function uniqueName(base: string): string {
    let name = base;
    for (let n = 2; usedNames.has(name); n++) name = `${base}${n}`;
    usedNames.add(name);
    return name;
  }

  function typeOf(values: unknown[], hint: string): string {
    const parts: string[] = [];
    const objects: Record<string, unknown>[] = [];
    const arrays: unknown[][] = [];
    const primitives = new Set<string>();
    let hasNull = false;

    for (const v of values) {
      if (v === null) hasNull = true;
      else if (Array.isArray(v)) arrays.push(v);
      else if (typeof v === 'object') objects.push(v as Record<string, unknown>);
      else primitives.add(typeof v);
    }

    for (const primitive of ['string', 'number', 'boolean']) if (primitives.has(primitive)) parts.push(primitive);
    if (hasNull) parts.push('null');
    if (arrays.length > 0) {
      const items = arrays.flat();
      const itemType = items.length > 0 ? typeOf(items, singular(hint)) : 'unknown';
      parts.push(itemType.includes(' | ') ? `(${itemType})[]` : `${itemType}[]`);
    }
    if (objects.length > 0) parts.push(interfaceOf(objects, hint));
    return parts.join(' | ');
  }

  /** Vários objetos da mesma lista viram uma interface só; o campo que falta
   * em algum deles sai como opcional. */
  function interfaceOf(objects: Record<string, unknown>[], hint: string): string {
    const name = uniqueName(hint);
    const index = declarations.push('') - 1;
    const keys = new Set(objects.flatMap((object) => Object.keys(object)));
    const lines = [...keys].map((key) => {
      const present = objects.filter((object) => Object.hasOwn(object, key)).map((object) => object[key]);
      const optional = present.length < objects.length ? '?' : '';
      return `  ${IDENTIFIER.test(key) ? key : JSON.stringify(key)}${optional}: ${typeOf(present, toTypeName(key))};`;
    });
    declarations[index] = lines.length > 0 ? `export interface ${name} {\n${lines.join('\n')}\n}` : `export type ${name} = Record<string, never>;`;
    return name;
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    typeOf([value], rootName);
  } else {
    usedNames.add(rootName);
    const index = declarations.push('') - 1;
    declarations[index] = `export type ${rootName} = ${typeOf([value], rootName)};`;
  }
  return declarations.join('\n\n');
}

/** Posição do primeiro erro de um texto que `JSON.parse` já recusou. A
 * mensagem do navegador não serve: o Chrome omite a posição em textos
 * curtos, e o Safari nunca informa. */
function findErrorIndex(text: string): number {
  let i = 0;
  const skip = () => {
    while (i < text.length && ' \t\n\r'.includes(text[i])) i++;
  };
  const token = (pattern: RegExp): boolean => {
    pattern.lastIndex = i;
    const match = pattern.exec(text);
    if (match) i += match[0].length;
    return match !== null;
  };
  // JSON proíbe caractere de controle dentro de string.
  // oxlint-disable-next-line no-control-regex
  const STRING = /"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y;
  const SCALAR = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y;

  function value(): boolean {
    skip();
    const open = text[i];
    if (open !== '{' && open !== '[') return token(STRING) || token(SCALAR);
    const close = open === '{' ? '}' : ']';
    i++;
    skip();
    if (text[i] === close) return token(/[}\]]/y);
    for (;;) {
      if (open === '{') {
        skip();
        if (!token(STRING)) return false;
        skip();
        if (!token(/:/y)) return false;
      }
      if (!value()) return false;
      skip();
      if (text[i] === close) return token(/[}\]]/y);
      if (!token(/,/y)) return false;
    }
  }

  if (value()) skip();
  return i;
}

export function locateError(text: string): { line: number; column: number } {
  const before = text.slice(0, findErrorIndex(text));
  return { line: before.split('\n').length, column: before.length - before.lastIndexOf('\n') };
}

/** Gera interfaces TypeScript a partir de um exemplo de JSON. Portado do
 * projeto json-para-typescript, do mesmo autor. */
export function jsonToTypeScript(input: string, rootName: string): JsonToTypeScriptResult {
  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch {
    return { ok: false, ...locateError(input) };
  }
  return { ok: true, output: generate(value, toTypeName(rootName.trim() || 'Root')) };
}
