import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { getProduct } from '../../services/publicData';
import { decodeQrFromFile } from '../../utils/decodeQrCode';
import { parseBarcode, type Nutrient } from '../../utils/nutrition';
import '../geography/geography.css';
import { useLoad } from '../geography/useLoad';
import './curiosities.css';

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Consulta nutricional',
    code: 'Código de barras',
    placeholder: 'Ex.: 7891000100103',
    submit: 'Consultar',
    photo: '📷 Usar uma foto do código',
    reading: 'Lendo a foto…',
    invalid: 'Esse código não é válido. Confira os números embaixo das barras: são 8, 12 ou 13.',
    unread: 'Não achei um código de produto nessa foto. Tente de mais perto, com boa luz, ou digite os números.',
    loading: 'Consultando o Open Food Facts…',
    unknown: 'Esse produto ainda não está no Open Food Facts.',
    unavailable: 'Não foi possível consultar agora. Verifique sua internet.',
    retry: 'Tentar de novo',
    unnamed: 'Produto sem nome',
    per100: 'Por 100 g ou 100 ml',
    noFacts: 'Sem tabela nutricional cadastrada.',
    nutrients: {
      calories: 'Calorias',
      carbohydrates: 'Carboidratos',
      sugars: 'Açúcares totais',
      addedSugars: 'Açúcares adicionados',
      protein: 'Proteínas',
      fat: 'Gorduras totais',
      saturatedFat: 'Gorduras saturadas',
      transFat: 'Gorduras trans',
      fiber: 'Fibras',
      sodium: 'Sódio',
    } satisfies Record<Nutrient, string>,
    nova: 'Processamento (NOVA)',
    novaNames: ['In natura ou pouco processado', 'Ingrediente culinário', 'Processado', 'Ultraprocessado'],
    ingredients: 'Ingredientes',
    allergens: 'Alergênicos cadastrados',
    noAllergens: 'nenhum, o que não garante que não tenha',
    allergenNames: {
      milk: 'leite',
      gluten: 'glúten',
      soybeans: 'soja',
      eggs: 'ovos',
      nuts: 'castanhas',
      peanuts: 'amendoim',
      fish: 'peixe',
      crustaceans: 'crustáceos',
      molluscs: 'moluscos',
      'sesame-seeds': 'gergelim',
      celery: 'aipo',
      mustard: 'mostarda',
      lupin: 'tremoço',
      'sulphur-dioxide-and-sulphites': 'sulfitos',
    } as Record<string, string>,
    updated: (date: string) => `Cadastro atualizado em ${date}.`,
    source: 'Dados e fotos:',
    hint: 'Base preenchida por voluntários: pode ter erro ou estar desatualizada. Em caso de alergia ou dieta médica, siga a embalagem. A foto do código é lida no seu aparelho e não é enviada.',
  },
  en: {
    locale: 'en-US',
    heading: 'Nutrition facts',
    code: 'Barcode',
    placeholder: 'E.g. 7891000100103',
    submit: 'Look up',
    photo: '📷 Use a photo of the barcode',
    reading: 'Reading the photo…',
    invalid: 'This code is not valid. Check the numbers under the bars: there are 8, 12 or 13.',
    unread: 'No product code found in this photo. Try closer, in good light, or type the numbers.',
    loading: 'Looking up Open Food Facts…',
    unknown: 'This product is not in Open Food Facts yet.',
    unavailable: 'Could not look it up right now. Check your connection.',
    retry: 'Try again',
    unnamed: 'Unnamed product',
    per100: 'Per 100 g or 100 ml',
    noFacts: 'No nutrition facts registered.',
    nutrients: {
      calories: 'Calories',
      carbohydrates: 'Carbohydrates',
      sugars: 'Total sugars',
      addedSugars: 'Added sugars',
      protein: 'Protein',
      fat: 'Total fat',
      saturatedFat: 'Saturated fat',
      transFat: 'Trans fat',
      fiber: 'Fiber',
      sodium: 'Sodium',
    } satisfies Record<Nutrient, string>,
    nova: 'Processing (NOVA)',
    novaNames: ['Unprocessed or minimally processed', 'Culinary ingredient', 'Processed', 'Ultra-processed'],
    ingredients: 'Ingredients',
    allergens: 'Registered allergens',
    noAllergens: 'none, which does not guarantee there are none',
    allergenNames: {} as Record<string, string>,
    updated: (date: string) => `Entry updated on ${date}.`,
    source: 'Data and photos:',
    hint: 'Filled in by volunteers: it may be wrong or out of date. For allergies or medical diets, follow the package. The photo of the barcode is read on your device and is not sent.',
  },
};

const load = (barcode: string) => getProduct(barcode);

export function NutritionForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  const [barcode, setBarcode] = useState<string | null>(null);
  const [error, setError] = useState<'invalid' | 'unread' | null>(null);
  const [reading, setReading] = useState(false);
  const { data, failed, retry } = useLoad(barcode, load);

  function search(value: string, problem: 'invalid' | 'unread') {
    const code = parseBarcode(value);
    setBarcode(code);
    setError(code ? null : problem);
  }

  async function handlePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setReading(true);
    setBarcode(null);
    setError(null);
    try {
      const code = (await decodeQrFromFile(file))?.text ?? '';
      if (parseBarcode(code)) setText(code);
      search(code, 'unread');
    } catch {
      setError('unread');
    } finally {
      setReading(false);
    }
  }

  const amount = (name: Nutrient, value: number) => {
    const [shown, unit] = name === 'calories' ? [value, 'kcal'] : name === 'sodium' ? [value * 1000, 'mg'] : [value, 'g'];
    return `${shown.toLocaleString(t.locale, { maximumFractionDigits: unit === 'g' ? 1 : 0 })} ${unit}`;
  };
  const product = data === 'unknown' ? null : data;
  const facts = product ? (Object.keys(t.nutrients) as Nutrient[]).filter((name) => product.nutrients[name] !== undefined) : [];

  return (
    <section className="geography-form">
      <h3>{t.heading}</h3>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          search(text, 'invalid');
        }}
      >
        <label htmlFor="nutrition-code">{t.code}</label>
        <input
          id="nutrition-code"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={t.placeholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" className="curiosities-action">
          {t.submit}
        </button>
      </form>
      <label className="nutrition-photo">
        {reading ? t.reading : t.photo}
        <input type="file" accept="image/*" disabled={reading} onChange={handlePhoto} />
      </label>

      {error && (
        <p className="error" role="alert">
          {t[error]}
        </p>
      )}
      {barcode && !data && !failed && <p role="status">{t.loading}</p>}
      {data === 'unknown' && <p role="status">{t.unknown}</p>}
      {failed && (
        <>
          <p className="error" role="alert">
            {t.unavailable}
          </p>
          <button type="button" onClick={retry}>
            {t.retry}
          </button>
        </>
      )}

      {product && (
        <div className="result">
          <div className="nutrition-product">
            {product.image && <img src={product.image} alt="" referrerPolicy="no-referrer" />}
            <h4>
              {product.name || t.unnamed}
              <small>{[product.brand, product.quantity].filter(Boolean).join(' · ')}</small>
            </h4>
          </div>

          <h5>{t.per100}</h5>
          {facts.length === 0 ? (
            <p>{t.noFacts}</p>
          ) : (
            <dl className="nutrition-facts">
              {facts.map((name) => (
                <div key={name}>
                  <dt>{t.nutrients[name]}</dt>
                  <dd>{amount(name, product.nutrients[name]!)}</dd>
                </div>
              ))}
            </dl>
          )}
          {product.nova && (
            <p>
              {t.nova}: <strong>{`${product.nova}, ${t.novaNames[product.nova - 1].toLowerCase()}`}</strong>
            </p>
          )}
          <p>
            {t.allergens}:{' '}
            <strong>
              {product.allergens.length > 0
                ? product.allergens.map((id) => t.allergenNames[id] ?? id.replace(/-/g, ' ')).join(', ')
                : t.noAllergens}
            </strong>
          </p>
          {product.ingredients && (
            <>
              <h5>{t.ingredients}</h5>
              <p>{product.ingredients}</p>
            </>
          )}
          <p>
            {t.source}{' '}
            <a href={`https://world.openfoodfacts.org/product/${barcode}`} target="_blank" rel="noreferrer">
              Open Food Facts
            </a>{' '}
            (ODbL, CC BY-SA). {product.updated !== null && t.updated(new Date(product.updated).toLocaleDateString(t.locale))}
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
