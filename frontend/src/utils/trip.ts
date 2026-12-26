// Mediana de 15 rotas reais; variou de 1,08 a 1,64 (ADR-109).
const ROAD_FACTOR = 1.2;

/** Km de estrada prováveis, a partir dos metros em linha reta. */
export function estimateRoadKm(straightMeters: number): number {
  return Math.round((straightMeters / 1000) * ROAD_FACTOR);
}

export interface TripInput {
  /** Só a ida. */
  roadKm: number;
  roundTrip: boolean;
  /** km/h */
  speed: number;
  /** km/l; `null` se não informado. */
  consumption: number | null;
  /** R$ por litro; `null` se não informado. */
  price: number | null;
  /** R$ na ida. */
  tolls: number;
  people: number;
}

export interface TripResult {
  km: number;
  minutes: number;
  liters: number | null;
  fuelCost: number | null;
  tolls: number;
  total: number | null;
  perPerson: number | null;
}

export function calculateTrip({ roadKm, roundTrip, speed, consumption, price, tolls, people }: TripInput): TripResult {
  const ways = roundTrip ? 2 : 1;
  const km = roadKm * ways;
  const liters = consumption === null ? null : km / consumption;
  const fuelCost = liters === null || price === null ? null : liters * price;
  const total = fuelCost === null ? null : fuelCost + tolls * ways;
  return {
    km,
    minutes: Math.round((km / speed) * 60),
    liters,
    fuelCost,
    tolls: tolls * ways,
    total,
    perPerson: total === null ? null : total / people,
  };
}
