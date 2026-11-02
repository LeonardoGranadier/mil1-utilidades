import { convertCase } from './caseConverter';

describe('convertCase', () => {
  it('converts camelCase input to every other case', () => {
    expect(convertCase('helloWorldTest', 'camel')).toBe('helloWorldTest');
    expect(convertCase('helloWorldTest', 'pascal')).toBe('HelloWorldTest');
    expect(convertCase('helloWorldTest', 'snake')).toBe('hello_world_test');
    expect(convertCase('helloWorldTest', 'kebab')).toBe('hello-world-test');
    expect(convertCase('helloWorldTest', 'constant')).toBe('HELLO_WORLD_TEST');
    expect(convertCase('helloWorldTest', 'title')).toBe('Hello World Test');
    expect(convertCase('helloWorldTest', 'sentence')).toBe('Hello world test');
  });

  it('converts snake_case input to camelCase', () => {
    expect(convertCase('hello_world_test', 'camel')).toBe('helloWorldTest');
  });

  it('converts kebab-case input to PascalCase', () => {
    expect(convertCase('hello-world-test', 'pascal')).toBe('HelloWorldTest');
  });

  it('converts SCREAMING_SNAKE_CASE input to kebab-case', () => {
    expect(convertCase('SCREAMING_SNAKE_CASE', 'kebab')).toBe('screaming-snake-case');
  });

  it('converts "texto com espaços" to snake_case', () => {
    expect(convertCase('texto com espaços', 'snake')).toBe('texto_com_espaços');
  });

  it('handles a single word', () => {
    expect(convertCase('Test', 'kebab')).toBe('test');
    expect(convertCase('Test', 'constant')).toBe('TEST');
  });

  it('returns an empty string for empty/whitespace-only input', () => {
    expect(convertCase('', 'camel')).toBe('');
    expect(convertCase('   ', 'camel')).toBe('');
  });
});

// ADR-089: a separação de palavras só via A-Z; acentuadas não separavam.
describe('convertCase with accents', () => {
  it.each([
    ['códigoÚnico', 'snake', 'código_único'],
    ['ÚltimoAcesso', 'kebab', 'último-acesso'],
    ['data_de_criação', 'camel', 'dataDeCriação'],
    ['ação rápida', 'pascal', 'AçãoRápida'],
  ] as const)('%s → %s', (input, target, expected) => {
    expect(convertCase(input, target)).toBe(expected);
  });
});
