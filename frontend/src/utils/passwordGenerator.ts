export interface PasswordOptions {
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

export type PasswordResult = { ok: true; password: string } | { ok: false; error: string };

const CHAR_SETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  // Sem caracteres ambíguos de propósito (ex.: aspas, backslash) que
  // costumam dar problema colados em outro lugar (URL, CSV, shell).
  symbols: '!@#$%^&*()-_=+[]{}',
};

/** Índice aleatório em [0, max) via `crypto.getRandomValues` — não
 * `Math.random()`, que não é seguro pra gerar senha (PRNG previsível). */
function secureRandomIndex(max: number): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % max;
}

function secureShuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Gera uma senha aleatória segura (`crypto.getRandomValues`, não
 * `Math.random`). Garante pelo menos 1 caractere de cada categoria
 * marcada — sem essa garantia, uma senha longa poderia sair só com
 * números por azar do sorteio. */
export function generatePassword(options: PasswordOptions): PasswordResult {
  const categories = (Object.keys(CHAR_SETS) as (keyof typeof CHAR_SETS)[]).filter((key) => options[key]);
  if (categories.length === 0) {
    return { ok: false, error: 'Selecione pelo menos um tipo de caractere.' };
  }
  if (options.length < categories.length) {
    return { ok: false, error: `O comprimento precisa ser pelo menos ${categories.length} para incluir todos os tipos marcados.` };
  }
  if (options.length < 4 || options.length > 128) {
    return { ok: false, error: 'O comprimento deve estar entre 4 e 128.' };
  }

  const guaranteed = categories.map((category) => {
    const set = CHAR_SETS[category];
    return set[secureRandomIndex(set.length)];
  });

  const fullPool = categories.map((category) => CHAR_SETS[category]).join('');
  const remaining = Array.from({ length: options.length - guaranteed.length }, () => fullPool[secureRandomIndex(fullPool.length)]);

  return { ok: true, password: secureShuffle([...guaranteed, ...remaining]).join('') };
}
