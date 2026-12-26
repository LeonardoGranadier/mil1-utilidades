export const NUTRIENTS = {
  calories: 'energy-kcal_100g',
  carbohydrates: 'carbohydrates_100g',
  sugars: 'sugars_100g',
  addedSugars: 'added-sugars_100g',
  protein: 'proteins_100g',
  fat: 'fat_100g',
  saturatedFat: 'saturated-fat_100g',
  transFat: 'trans-fat_100g',
  fiber: 'fiber_100g',
  /** Em gramas, como a API devolve. */
  sodium: 'sodium_100g',
} as const;

export type Nutrient = keyof typeof NUTRIENTS;

export interface Product {
  name: string;
  brand: string;
  quantity: string;
  image: string | null;
  /** Por 100 g ou 100 ml. */
  nutrients: Partial<Record<Nutrient, number>>;
  /** Grau de processamento, de 1 a 4. */
  nova: number | null;
  ingredients: string;
  /** Códigos sem o idioma, como "milk". */
  allergens: string[];
  updated: number | null;
}

export const PRODUCT_FIELDS =
  'product_name,product_name_pt,brands,quantity,nutriments,nova_group,image_front_small_url,allergens_tags,ingredients_text_pt,ingredients_text,last_modified_t';

/** Código de barras de produto (EAN-13, EAN-8 ou UPC-A) com o dígito
 * verificador certo; `null` se não for. */
export function parseBarcode(text: string): string | null {
  const digits = text.replace(/[\s.-]/g, '');
  if (!/^(\d{8}|\d{12}|\d{13})$/.test(digits)) return null;
  // Da direita para a esquerda, pesos 3 e 1, sem contar o verificador.
  const sum = [...digits.slice(0, -1)].reverse().reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === Number(digits.at(-1)) ? digits : null;
}

export function parseProduct(raw: unknown): Product | 'unknown' {
  const answer = raw as { status?: unknown; product?: Record<string, unknown> } | null;
  if (!answer || typeof answer !== 'object' || !('status' in answer)) throw new Error('Unexpected product format');
  const { product } = answer;
  if (answer.status === 0 || !product) return 'unknown';

  const text = (key: string) => (typeof product[key] === 'string' ? (product[key] as string).trim() : '');
  const facts = (product.nutriments ?? {}) as Record<string, unknown>;
  const nutrients: Product['nutrients'] = {};
  for (const [name, key] of Object.entries(NUTRIENTS) as [Nutrient, string][]) {
    const value = facts[key];
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) nutrients[name] = value;
  }
  const image = text('image_front_small_url');
  const nova = Number(product.nova_group);
  return {
    name: text('product_name_pt') || text('product_name'),
    brand: text('brands').split(',')[0].trim(),
    quantity: text('quantity'),
    image: image.startsWith('https://images.openfoodfacts.org/') ? image : null,
    nutrients,
    nova: [1, 2, 3, 4].includes(nova) ? nova : null,
    ingredients: text('ingredients_text_pt') || text('ingredients_text'),
    allergens: Array.isArray(product.allergens_tags) ? product.allergens_tags.map((tag) => String(tag).replace(/^[a-z]{2}:/, '')) : [],
    updated: typeof product.last_modified_t === 'number' ? product.last_modified_t * 1000 : null,
  };
}
