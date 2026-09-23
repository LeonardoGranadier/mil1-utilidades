export interface RegexMatch {
  match: string;
  index: number;
  groups: string[];
}

export type TestRegexResult = { ok: true; matches: RegexMatch[] } | { ok: false; error: string };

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
    return { ok: false, error: error instanceof Error ? error.message : 'Padrão de regex inválido.' };
  }

  const matches: RegexMatch[] = [];
  for (const match of input.matchAll(regex)) {
    matches.push({ match: match[0], index: match.index ?? -1, groups: match.slice(1).map((group) => group ?? '') });
  }

  return { ok: true, matches };
}
