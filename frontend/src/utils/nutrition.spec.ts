import { parseBarcode, parseProduct } from './nutrition';

it('checks the last digit of the barcode', () => {
  expect(parseBarcode('7891000100103')).toBe('7891000100103');
  expect(parseBarcode(' 7891000 100103 ')).toBe('7891000100103');
  expect(parseBarcode('96385074')).toBe('96385074');
  expect(parseBarcode('036000291452')).toBe('036000291452');
  for (const wrong of ['', '7891000100104', '789', 'https://x.com', '7891000100103/..']) expect(parseBarcode(wrong)).toBeNull();
});

describe('parseProduct', () => {
  it('reads only what is valid', () => {
    const product = parseProduct({
      status: 1,
      product: {
        product_name: 'Milk', product_name_pt: ' Leite ', brands: 'A, B', nova_group: 4,
        nutriments: { 'energy-kcal_100g': 325, sodium_100g: 0.094, fat_100g: '8', fiber_100g: -1 },
        image_front_small_url: 'https://outro.example/x.jpg', allergens_tags: ['en:milk'], last_modified_t: 1797441827,
      },
    });
    expect(product).toMatchObject({
      name: 'Leite', brand: 'A', quantity: '', image: null, nova: 4, allergens: ['milk'], nutrients: { calories: 325, sodium: 0.094 },
    });
    expect(Object.keys((product as Exclude<typeof product, 'unknown'>).nutrients)).toEqual(['calories', 'sodium']);
  });

  it('tells a missing product from another format', () => {
    expect(parseProduct({ status: 0 })).toBe('unknown');
    expect(() => parseProduct({ error: 'x' })).toThrow();
    expect(() => parseProduct(null)).toThrow();
  });
});
