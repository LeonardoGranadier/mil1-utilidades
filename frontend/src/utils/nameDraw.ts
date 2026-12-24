export type NameDrawError = 'empty' | 'quantity' | 'too-many';
export type NameDrawResult = { ok: true; winners: string[]; total: number } | { ok: false; error: NameDrawError };

/** Um nome por linha. Se a pessoa colou tudo numa linha só, separa por
 * vírgula ou ponto e vírgula. */
export function parseNames(text: string): string[] {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length !== 1) return lines;
  return lines[0].split(/[,;]/).map((name) => name.trim()).filter(Boolean);
}

/** Ignora maiúsculas, acentos e espaços repetidos, mantendo a 1ª grafia. */
export function uniqueNames(names: string[]): string[] {
  const seen = new Set<string>();
  return names.filter((name) => {
    const key = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Inteiro de 0 a max-1 com `crypto`. Descarta a sobra do fim da faixa de 32
 * bits, senão os primeiros nomes teriam uma chance um pouco maior. */
function randomIndex(max: number): number {
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

/** Sorteia sem reposição (Fisher-Yates parcial): cada linha ganha no máximo
 * uma vez, e a ordem do resultado também é sorteada. */
export function drawNames(text: string, quantity: number, removeDuplicates: boolean): NameDrawResult {
  const parsed = parseNames(text);
  const pool = removeDuplicates ? uniqueNames(parsed) : parsed;
  if (pool.length === 0) return { ok: false, error: 'empty' };
  if (!Number.isInteger(quantity) || quantity < 1) return { ok: false, error: 'quantity' };
  if (quantity > pool.length) return { ok: false, error: 'too-many' };

  const total = pool.length;
  for (let i = 0; i < quantity; i++) {
    const j = i + randomIndex(total - i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return { ok: true, winners: pool.slice(0, quantity), total };
}
