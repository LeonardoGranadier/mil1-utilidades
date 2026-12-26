import { parseJsonKeepingNumbers, rawNumberText } from './jsonNumbers';
import { locateError, singular, toTypeName } from './jsonToTypeScript';

export type JavaStyle = 'record' | 'class';
export type JsonToJavaResult = { ok: true; output: string } | { ok: false; line: number; column: number };

const RESERVED = new Set(
  ('abstract assert boolean break byte case catch char class const continue default do double else enum extends false final finally float ' +
    'for goto if implements import instanceof int interface long native new null package private protected public return short static ' +
    'strictfp super switch synchronized this throw throws transient true try void volatile while _ ' +
    // Nomes que um record não aceita como campo.
    'clone finalize getClass hashCode notify notifyAll toString wait').split(' '),
);
// Tipos que o código gerado usa ou que são de java.lang.
const TAKEN_TYPES = ['String', 'Integer', 'Long', 'Double', 'Boolean', 'Object', 'List', 'BigInteger', 'BigDecimal', 'JsonProperty', 'Record'];

function fieldName(key: string): string {
  const words = key.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const name = words.map((word, index) => (index === 0 ? word[0].toLowerCase() + word.slice(1) : word[0].toUpperCase() + word.slice(1))).join('');
  if (!name) return 'field';
  return /^\p{N}/u.test(name) ? `_${name}` : RESERVED.has(name) ? `${name}Value` : name;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Do menor para o maior: o tipo de uma lista é o maior entre os itens. */
const NUMBER_TYPES = ['Integer', 'Long', 'BigInteger', 'Double'];
function numberType(text: string): string {
  if (/[.eE]/.test(text)) return 'Double';
  const value = BigInt(text);
  const fits = (bits: bigint) => value >= -(2n ** (bits - 1n)) && value < 2n ** (bits - 1n);
  return fits(32n) ? 'Integer' : fits(64n) ? 'Long' : 'BigInteger';
}
const PRIMITIVES: Record<string, string> = { Integer: 'int', Long: 'long', Double: 'double', Boolean: 'boolean' };

function generate(value: unknown, rootName: string, style: JavaStyle): string {
  const declarations: string[] = [];
  const usedNames = new Set(TAKEN_TYPES);
  const imports = new Set<string>();

  function unique(base: string, used: Set<string>): string {
    let name = base;
    for (let n = 2; used.has(name); n++) name = `${base}${n}`;
    used.add(name);
    return name;
  }

  function typeOf(values: unknown[], hint: string): string {
    const known = values.filter((item) => item !== null);
    const numbers = known.map((item) => rawNumberText(item) ?? (typeof item === 'number' ? String(item) : null));
    if (known.length === 0) return 'Object';
    if (numbers.every((text) => text !== null)) {
      const type = NUMBER_TYPES[Math.max(...numbers.map((text) => NUMBER_TYPES.indexOf(numberType(text))))];
      if (type === 'BigInteger') imports.add('java.math.BigInteger');
      return type;
    }
    if (known.every((item) => typeof item === 'string')) return 'String';
    if (known.every((item) => typeof item === 'boolean')) return 'Boolean';
    if (known.every(Array.isArray)) {
      imports.add('java.util.List');
      return `List<${typeOf(known.flat(), singular(hint))}>`;
    }
    if (numbers.every((text) => text === null) && known.every(isObject)) return declare(known, hint);
    return 'Object';
  }

  function declare(objects: Record<string, unknown>[], hint: string): string {
    const name = unique(hint, usedNames);
    const index = declarations.push('') - 1;
    const usedFields = new Set<string>();
    const fields = [...new Set(objects.flatMap((object) => Object.keys(object)))].map((key) => {
      const present = objects.filter((object) => Object.hasOwn(object, key)).map((object) => object[key]);
      const field = unique(fieldName(key), usedFields);
      const boxed = typeOf(present, toTypeName(key));
      // `int` não guarda "sem valor": campo que falta ou é nulo fica `Integer`.
      const optional = present.length < objects.length || present.includes(null);
      if (field !== key) imports.add('com.fasterxml.jackson.annotation.JsonProperty');
      return { field, type: optional ? boxed : (PRIMITIVES[boxed] ?? boxed), note: field === key ? '' : `@JsonProperty(${JSON.stringify(key)})` };
    });

    if (style === 'record') {
      const lines = fields.map(({ field, type, note }) => `    ${note && `${note} `}${type} ${field}`);
      declarations[index] = lines.length > 0 ? `record ${name}(\n${lines.join(',\n')}\n) {}` : `record ${name}() {}`;
      return name;
    }
    const members = fields.map(({ field, type, note }) => `${note && `    ${note}\n`}    private ${type} ${field};`);
    const methods = fields.map(({ field, type }) => {
      const suffix = field[0].toUpperCase() + field.slice(1);
      return `    public ${type} ${type === 'boolean' ? 'is' : 'get'}${suffix}() {\n        return ${field};\n    }\n\n    public void set${suffix}(${type} ${field}) {\n        this.${field} = ${field};\n    }`;
    });
    declarations[index] = `class ${name} {\n${[members.join('\n'), ...methods].filter(Boolean).join('\n\n')}\n}`;
    return name;
  }

  let note = '';
  if (isObject(value) && rawNumberText(value) === null) declare([value], rootName);
  else note = `// ${typeOf([value], rootName)}\n\n`;
  const header = [...imports].sort().map((name) => `import ${name};`);
  return `${header.length > 0 ? `${header.join('\n')}\n\n` : ''}${note}${declarations.join('\n\n')}`.trimEnd();
}

/** Gera records ou classes Java a partir de um exemplo de JSON. */
export function jsonToJava(input: string, rootName: string, style: JavaStyle): JsonToJavaResult {
  let value: unknown;
  try {
    value = parseJsonKeepingNumbers(input);
  } catch {
    return { ok: false, ...locateError(input) };
  }
  return { ok: true, output: generate(value, toTypeName(rootName.trim() || 'Root'), style) };
}
