import ts from 'typescript';
import { jsonToTypeScript, toTypeName } from './jsonToTypeScript';

function convert(json: string, name = 'Pedido'): string {
  const result = jsonToTypeScript(json, name);
  if (!result.ok) throw new Error('JSON inválido');
  return result.output;
}

/** Erros de sintaxe do próprio compilador do TypeScript. */
function syntaxErrors(code: string): number {
  return ts.transpileModule(code, { reportDiagnostics: true }).diagnostics?.length ?? 0;
}

describe('jsonToTypeScript', () => {
  it('merges list items and marks missing fields as optional', () => {
    expect(convert('{"id":1,"produtos":[{"sku":"a"},{"sku":"b","desconto":10}],"cupom":null}')).toBe(
      'export interface Pedido {\n  id: number;\n  produtos: Produto[];\n  cupom: null;\n}\n\n' +
        'export interface Produto {\n  sku: string;\n  desconto?: number;\n}',
    );
  });

  it('handles mixed, empty and nested lists', () => {
    expect(convert('{"a":[1,"x",null],"b":[],"c":[[1],[2]]}')).toBe(
      'export interface Pedido {\n  a: (string | number | null)[];\n  b: unknown[];\n  c: number[][];\n}',
    );
  });

  it('accepts a list or a simple value as the root', () => {
    expect(convert('[{"id":1}]', 'Pedidos')).toBe('export type Pedidos = Pedido[];\n\nexport interface Pedido {\n  id: number;\n}');
    expect(convert('3')).toBe('export type Pedido = number;');
  });

  it('does not reuse a name for different objects', () => {
    const output = convert('{"a":{"item":{"x":1}},"b":{"item":{"y":2}}}');
    expect(output).toContain('interface Item {');
    expect(output).toContain('interface Item2 {');
  });

  it('always generates valid TypeScript', () => {
    const output = convert('{"nome completo":"a","2fa":true,"class":{},"ação":{"__proto__":{"x":1}},"":[{"a-b":1}]}', '1 tipo');
    expect(syntaxErrors(output)).toBe(0);
    expect(output).toContain('"nome completo": string;');
  });

  it.each([
    ['{\n  "a": 1,\n  "b": x\n}', 3, 8],
    ['{"a":1,}', 1, 8],
    ["{'a':1}", 1, 2],
    ['[1 2]', 1, 4],
    ['{"a":{"b":[1,2}}', 1, 15],
    ['{"a":1} x', 1, 9],
    ['{"a":"sem fim', 1, 6],
    ['', 1, 1],
  ])('reports where %j is broken', (json, line, column) => {
    expect(jsonToTypeScript(json, 'A')).toEqual({ ok: false, line, column });
  });

  it('builds a valid type name from any text', () => {
    expect(toTypeName('itens do pedido')).toBe('ItensDoPedido');
    expect(toTypeName('2024')).toBe('_2024');
    expect(toTypeName('!!!')).toBe('Item');
  });
});
