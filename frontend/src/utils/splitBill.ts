export interface SplitBillInput {
  /** Total da conta em reais, sem o serviço. */
  total: number;
  /** Quanto do total é bebida alcoólica (0 divide tudo igual). */
  drinks: number;
  servicePercent: number;
  people: number;
  /** Quantas dessas pessoas beberam. */
  drinkers: number;
}

export type SplitBillError = 'total' | 'drinks' | 'service' | 'people' | 'drinkers';

export interface SplitBill {
  totalWithService: number;
  service: number;
  perDrinker: number;
  /** `null` quando todos pagam igual. */
  perNonDrinker: number | null;
  /** Sobra do arredondamento para cima, para a soma nunca faltar. */
  leftover: number;
}

export type SplitBillResult = ({ ok: true } & SplitBill) | { ok: false; error: SplitBillError };

const toCents = (value: number) => Math.round(value * 100);
/** Arredonda para cima, ignorando o ruído de ponto flutuante. */
const ceilCents = (cents: number) => Math.ceil(cents - 1e-6);

/** Tudo em centavos. Cada parte é arredondada para cima: com R$ 100 para 3,
 * R$ 33,33 deixaria a mesa devendo 1 centavo. */
export function splitBill({ total, drinks, servicePercent, people, drinkers }: SplitBillInput): SplitBillResult {
  if (!(total > 0) || !Number.isFinite(total)) return { ok: false, error: 'total' };
  if (!(drinks >= 0) || drinks > total) return { ok: false, error: 'drinks' };
  if (!(servicePercent >= 0 && servicePercent <= 100)) return { ok: false, error: 'service' };
  if (!Number.isInteger(people) || people < 1 || people > 1000) return { ok: false, error: 'people' };
  const splitsDrinks = drinks > 0;
  if (splitsDrinks && (!Number.isInteger(drinkers) || drinkers < 1 || drinkers > people)) {
    return { ok: false, error: 'drinkers' };
  }

  const totalCents = toCents(total);
  const drinksCents = splitsDrinks ? toCents(drinks) : 0;
  const serviceCents = Math.round((totalCents * servicePercent) / 100);
  const grandTotal = totalCents + serviceCents;
  // O serviço acompanha o consumo de cada um.
  const factor = grandTotal / totalCents;

  const base = ((totalCents - drinksCents) / people) * factor;
  const hasNonDrinkers = splitsDrinks && drinkers < people;
  const drinkerCount = splitsDrinks ? drinkers : people;
  const perDrinker = ceilCents(base + (splitsDrinks ? (drinksCents / drinkers) * factor : 0));
  const perNonDrinker = hasNonDrinkers ? ceilCents(base) : null;
  const collected = perDrinker * drinkerCount + (perNonDrinker ?? 0) * (people - drinkerCount);

  return {
    ok: true,
    totalWithService: grandTotal / 100,
    service: serviceCents / 100,
    perDrinker: perDrinker / 100,
    perNonDrinker: perNonDrinker === null ? null : perNonDrinker / 100,
    leftover: (collected - grandTotal) / 100,
  };
}
