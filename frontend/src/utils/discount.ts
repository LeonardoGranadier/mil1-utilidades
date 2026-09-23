export interface DiscountResult {
  finalPrice: number;
  savings: number;
  discountPercent: number;
}

/** Aplica um desconto percentual sobre um preço original. */
export function calculateDiscountFromPercent(originalPrice: number, discountPercent: number): DiscountResult {
  const savings = originalPrice * (discountPercent / 100);
  return { finalPrice: originalPrice - savings, savings, discountPercent };
}

/** Calcula o desconto a partir do valor final já com desconto aplicado —
 * útil quando o usuário sabe o preço "de" e o preço "por", e quer saber
 * quantos % de desconto isso representa. */
export function calculateDiscountFromFinalPrice(originalPrice: number, finalPrice: number): DiscountResult {
  const savings = originalPrice - finalPrice;
  const discountPercent = originalPrice === 0 ? 0 : (savings / originalPrice) * 100;
  return { finalPrice, savings, discountPercent };
}
