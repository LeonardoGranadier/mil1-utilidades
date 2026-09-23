export interface MarginMarkup {
  marginPercent: number;
  markupPercent: number;
}

export type PriceResult = { ok: true; price: number } | { ok: false; error: string };

/** A partir de custo e preço de venda, calcula os dois indicadores — que
 * são frequentemente confundidos: margem é sobre o PREÇO ((preço-custo)/preço),
 * markup é sobre o CUSTO ((preço-custo)/custo). */
export function calculateMarginAndMarkup(cost: number, price: number): MarginMarkup {
  const profit = price - cost;
  return {
    marginPercent: price === 0 ? 0 : (profit / price) * 100,
    markupPercent: cost === 0 ? 0 : (profit / cost) * 100,
  };
}

/** Preço de venda a partir do custo e de uma margem-alvo (% sobre o preço).
 * price = cost / (1 - margin/100) — margin >= 100% não tem solução (preço
 * infinito: significaria vender de graça e ainda ter 100% de margem). */
export function priceFromMargin(cost: number, marginPercent: number): PriceResult {
  if (marginPercent >= 100) {
    return { ok: false, error: 'Margem sobre o preço não pode ser 100% ou mais (não existe preço que resolva isso).' };
  }
  return { ok: true, price: cost / (1 - marginPercent / 100) };
}

/** Preço de venda a partir do custo e de um markup-alvo (% sobre o custo).
 * price = cost * (1 + markup/100). */
export function priceFromMarkup(cost: number, markupPercent: number): PriceResult {
  return { ok: true, price: cost * (1 + markupPercent / 100) };
}
