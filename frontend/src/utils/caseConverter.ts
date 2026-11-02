export const CASE_TYPES = ['camel', 'pascal', 'snake', 'kebab', 'constant', 'title', 'sentence'] as const;
export type CaseType = (typeof CASE_TYPES)[number];

export const CASE_LABELS: Record<CaseType, string> = {
  camel: 'camelCase',
  pascal: 'PascalCase',
  snake: 'snake_case',
  kebab: 'kebab-case',
  constant: 'CONSTANT_CASE',
  title: 'Title Case',
  sentence: 'Sentence case',
};

// Quebra qualquer formato de entrada (camelCase, PascalCase, snake_case,
// kebab-case, "texto com espaços", ou uma mistura) em palavras minúsculas —
// a partir daí, cada case-alvo é só um jeito diferente de juntar de volta.
function splitWords(input: string): string[] {
  return input
    .trim()
    // `\p{…}` e não A-Z: "códigoÚnico" não se separava (ADR-089).
    .replace(/([\p{Ll}\d])(\p{Lu})/gu, '$1 $2') // camelCase / snake2Case -> separa antes da maiúscula
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, '$1 $2') // ABCDef -> ABC Def (sigla seguida de palavra)
    .replace(/[_\-\s]+/g, ' ') // delimitadores existentes viram espaço
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function convertCase(input: string, target: CaseType): string {
  const words = splitWords(input);
  if (words.length === 0) return '';

  switch (target) {
    case 'camel':
      return words.map((word, index) => (index === 0 ? word : capitalize(word))).join('');
    case 'pascal':
      return words.map(capitalize).join('');
    case 'snake':
      return words.join('_');
    case 'kebab':
      return words.join('-');
    case 'constant':
      return words.join('_').toUpperCase();
    case 'title':
      return words.map(capitalize).join(' ');
    case 'sentence':
      return capitalize(words.join(' '));
  }
}
