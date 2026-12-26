export interface RandomNumberOptions {
  min: number;
  max: number;
  quantity: number;
  unique: boolean;
  decimals: number;
}

export type RandomNumberError = 'range' | 'order' | 'quantity' | 'decimals' | 'none' | 'few';

export type RandomNumberResult = { ok: true; numbers: number[] } | { ok: false; error: RandomNumberError };

// Remove o ruído de ponto flutuante antes de arredondar pra cima/baixo
// (ex.: 0.29 * 100 = 28.999999999999996, que `Math.floor` levaria a 28).
function scaleToGrid(value: number, factor: number): number {
  return Number((value * factor).toFixed(6));
}

/** Sorteia um valor da "grade" de números possíveis no intervalo (inteiros,
 * ou múltiplos de 0,1 / 0,01… conforme as casas decimais), **com a mesma
 * chance para cada um**, extremos inclusos. Antes, `Math.random()` contínuo
 * + arredondamento dava metade da chance ao mínimo e ao máximo (de 1 a 5:
 * 12,5% para 1 e 5, 25% para os outros) — achado ao escrever o texto de
 * SEO da ferramenta (ADR-079). */
function randomOnGrid(low: number, high: number, factor: number, decimals: number): number {
  const k = low + Math.floor(Math.random() * (high - low + 1));
  return Number((k / factor).toFixed(decimals));
}

/** Gera N números aleatórios num intervalo — com ou sem repetição, inteiros
 * ou com casas decimais. `Math.random()` é suficiente aqui (sorteio/jogo,
 * não segurança — diferente do gerador de senha, que usa `crypto`). */
export function generateRandomNumbers(options: RandomNumberOptions): RandomNumberResult {
  const { min, max, quantity, unique, decimals } = options;

  if (!Number.isFinite(min) || !Number.isFinite(max)) return { ok: false, error: 'range' };
  if (min > max) return { ok: false, error: 'order' };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
    return { ok: false, error: 'quantity' };
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 10) {
    return { ok: false, error: 'decimals' };
  }

  const factor = 10 ** decimals;
  const low = Math.ceil(scaleToGrid(min, factor));
  const high = Math.floor(scaleToGrid(max, factor));
  if (high < low) {
    return { ok: false, error: 'none' };
  }
  const draw = () => randomOnGrid(low, high, factor, decimals);

  if (unique) {
    if (high - low + 1 < quantity) {
      return { ok: false, error: 'few' };
    }

    const numbers = new Set<number>();
    // Sem repetição: sorteia até preencher. O tamanho do intervalo já foi
    // conferido acima, e o limite de tentativas cobre com folga o pior caso
    // permitido (1000 números de 1000 possíveis: ~7500 sorteios esperados).
    let attempts = 0;
    const maxAttempts = quantity * 100 + 1000;
    while (numbers.size < quantity && attempts < maxAttempts) {
      numbers.add(draw());
      attempts++;
    }
    if (numbers.size < quantity) {
      return { ok: false, error: 'few' };
    }
    return { ok: true, numbers: [...numbers] };
  }

  return { ok: true, numbers: Array.from({ length: quantity }, draw) };
}
