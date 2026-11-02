export interface RegexMatch {
  match: string;
  index: number;
  groups: string[];
}

export type TestRegexResult = { ok: true; matches: RegexMatch[]; total: number } | { ok: false; error: string };

// Uma regex que casa em todo caractere (como `a*` num texto grande) montava
// uma tabela com dezenas de milhares de linhas e travava a página. Guarda
// as primeiras 1000 e conta o resto (ADR-090).
export const MAX_SHOWN_MATCHES = 1000;

/** Testa uma regex contra um texto, devolvendo todas as ocorrências (a
 * flag "g" é sempre adicionada — sem ela `matchAll` lança erro — mesmo se
 * o usuário não digitou "g", já que aqui o objetivo é listar toda ocorrência). */
export function testRegex(pattern: string, flags: string, input: string): TestRegexResult {
  if (!pattern) {
    return { ok: false, error: 'Digite um padrão.' };
  }

  let regex: RegExp;
  try {
    const normalizedFlags = flags.includes('g') ? flags : `${flags}g`;
    regex = new RegExp(pattern, normalizedFlags);
  } catch (error) {
    return { ok: false, error: `Regex inválida: ${error instanceof Error ? error.message : 'padrão não reconhecido.'}` };
  }

  const matches: RegexMatch[] = [];
  let total = 0;
  for (const match of input.matchAll(regex)) {
    total++;
    if (matches.length < MAX_SHOWN_MATCHES) {
      matches.push({ match: match[0], index: match.index ?? -1, groups: match.slice(1).map((group) => group ?? '') });
    }
  }

  return { ok: true, matches, total };
}
