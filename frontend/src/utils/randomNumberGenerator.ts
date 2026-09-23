export interface RandomNumberOptions {
  min: number;
  max: number;
  quantity: number;
  unique: boolean;
  decimals: number;
}

export type RandomNumberResult = { ok: true; numbers: number[] } | { ok: false; error: string };

function randomInRange(min: number, max: number, decimals: number): number {
  const value = Math.random() * (max - min) + min;
  return Number(value.toFixed(decimals));
}

/** Gera N números aleatórios num intervalo — com ou sem repetição, inteiros
 * ou com casas decimais. `Math.random()` é suficiente aqui (sorteio/jogo,
 * não segurança — diferente do gerador de senha, que usa `crypto`). */
export function generateRandomNumbers(options: RandomNumberOptions): RandomNumberResult {
  const { min, max, quantity, unique, decimals } = options;

  if (min > max) return { ok: false, error: 'O valor mínimo não pode ser maior que o máximo.' };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
    return { ok: false, error: 'A quantidade deve ser um número inteiro entre 1 e 1000.' };
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 10) {
    return { ok: false, error: 'As casas decimais devem ser um número inteiro entre 0 e 10.' };
  }

  if (unique) {
    if (decimals === 0) {
      const rangeSize = Math.floor(max) - Math.ceil(min) + 1;
      if (rangeSize < quantity) {
        return { ok: false, error: 'O intervalo não tem números inteiros suficientes para essa quantidade sem repetir.' };
      }
    }

    const numbers = new Set<number>();
    // Sem repetição: sorteia até preencher — funciona bem quando o
    // intervalo é bem maior que a quantidade pedida (caso comum); para
    // decimais, a chance de colisão é próxima de zero na prática.
    let attempts = 0;
    const maxAttempts = quantity * 100 + 1000;
    while (numbers.size < quantity && attempts < maxAttempts) {
      numbers.add(randomInRange(min, max, decimals));
      attempts++;
    }
    if (numbers.size < quantity) {
      return { ok: false, error: 'Não foi possível sortear números suficientes sem repetir nesse intervalo.' };
    }
    return { ok: true, numbers: [...numbers] };
  }

  return { ok: true, numbers: Array.from({ length: quantity }, () => randomInRange(min, max, decimals)) };
}
