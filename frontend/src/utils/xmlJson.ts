import { parseJsonKeepingNumbers, rawNumberText } from './jsonNumbers';

export type XmlError = 'invalidXml' | 'invalidJson' | 'entity' | 'tooDeep' | { badName: string };
export type XmlJsonResult = { ok: true; output: string } | { ok: false; error: XmlError };

const NAME = /^[\p{L}_][\p{L}\p{N}_.-]*(:[\p{L}_][\p{L}\p{N}_.-]*)?$/u;
// Fora do que o XML 1.0 aceita, mesmo escapado.
// oxlint-disable-next-line no-control-regex
const FORBIDDEN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g;

type Node = string | { [key: string]: Node | Node[] };

function readElement(element: Element): Node {
  // Sem protótipo: `<__proto__>` vira uma chave comum.
  const result: { [key: string]: Node | Node[] } = Object.create(null);
  for (const { name, value } of element.attributes) result[`@${name}`] = value;

  let text = '';
  for (const child of element.childNodes) {
    if (child.nodeType === 3 || child.nodeType === 4) text += child.nodeValue ?? '';
    if (child.nodeType !== 1) continue;
    const { nodeName } = child;
    const value = readElement(child as Element);
    const known = result[nodeName];
    if (known === undefined) result[nodeName] = value;
    else if (Array.isArray(known)) known.push(value);
    else result[nodeName] = [known, value];
  }

  if (Object.keys(result).length === 0) return text.trim() === '' ? '' : text;
  // Só espaço entre os elementos é indentação, não conteúdo.
  if (text.trim() !== '') result['#text'] = text.trim();
  return result;
}

/** Os valores continuam texto: um CEP "01310" viraria 1310 se fosse número. */
export function xmlToJson(input: string): XmlJsonResult {
  // Entidades próprias podem se multiplicar até travar a página.
  if (/<!ENTITY/i.test(input)) return { ok: false, error: 'entity' };
  const parsed = new DOMParser().parseFromString(input.trim(), 'application/xml');
  if (parsed.getElementsByTagName('parsererror').length > 0 || !parsed.documentElement) return { ok: false, error: 'invalidXml' };
  try {
    return { ok: true, output: JSON.stringify({ [parsed.documentElement.nodeName]: readElement(parsed.documentElement) }, null, 2) };
  } catch {
    return { ok: false, error: 'tooDeep' };
  }
}

class BadName extends Error {}

const escapeXml = (text: string) =>
  text.replace(FORBIDDEN, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r/g, '&#13;');
const escapeAttribute = (text: string) => escapeXml(text).replace(/"/g, '&quot;').replace(/\n/g, '&#10;').replace(/\t/g, '&#9;');

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && rawNumberText(value) === null;
const scalar = (value: unknown) => (value === null || value === undefined ? '' : (rawNumberText(value) ?? String(value)));

function writeElement(name: string, value: unknown, indent: string): string {
  if (!NAME.test(name)) throw new BadName(name);
  if (Array.isArray(value)) {
    // Lista dentro de lista não tem nome próprio em XML.
    return value.map((item) => (Array.isArray(item) ? writeElement(name, { item }, indent) : writeElement(name, item, indent))).join('\n');
  }
  if (!isObject(value)) {
    const text = escapeXml(scalar(value));
    return text === '' ? `${indent}<${name}/>` : `${indent}<${name}>${text}</${name}>`;
  }

  let attributes = '';
  let text = '';
  const children: string[] = [];
  for (const [key, item] of Object.entries(value)) {
    if (key === '#text') text = escapeXml(scalar(item));
    else if (key.startsWith('@') && !isObject(item) && !Array.isArray(item)) {
      if (!NAME.test(key.slice(1))) throw new BadName(key);
      attributes += ` ${key.slice(1)}="${escapeAttribute(scalar(item))}"`;
    } else if (!Array.isArray(item) || item.length > 0) children.push(writeElement(key, item, `${indent}  `));
  }
  if (children.length === 0) return text === '' ? `${indent}<${name}${attributes}/>` : `${indent}<${name}${attributes}>${text}</${name}>`;
  const first = text === '' ? '' : `${indent}  ${text}\n`;
  return `${indent}<${name}${attributes}>\n${first}${children.join('\n')}\n${indent}</${name}>`;
}

/** Um XML tem um elemento raiz só: sem um candidato, usa `<root>`. */
export function jsonToXml(input: string): XmlJsonResult {
  let value: unknown;
  try {
    value = parseJsonKeepingNumbers(input);
  } catch {
    return { ok: false, error: 'invalidJson' };
  }
  try {
    const keys = isObject(value) ? Object.keys(value) : [];
    const only = isObject(value) && keys.length === 1 && /^[^@#]/.test(keys[0]) && !Array.isArray(value[keys[0]]) ? keys[0] : null;
    const body =
      only !== null
        ? writeElement(only, (value as Record<string, unknown>)[only], '')
        : writeElement('root', Array.isArray(value) ? { item: value } : value, '');
    return { ok: true, output: `<?xml version="1.0" encoding="UTF-8"?>\n${body}` };
  } catch (error) {
    return { ok: false, error: error instanceof BadName ? { badName: error.message } : 'tooDeep' };
  }
}
