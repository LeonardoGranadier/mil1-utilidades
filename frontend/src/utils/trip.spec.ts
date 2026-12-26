import { calculateTrip, estimateRoadKm } from './trip';

const trip = { roadKm: 400, roundTrip: false, speed: 80, consumption: 10, price: 6, tolls: 50, people: 4 };

describe('calculateTrip', () => {
  it('computes time, fuel, total and share', () => {
    expect(calculateTrip(trip)).toEqual({ km: 400, minutes: 300, liters: 40, fuelCost: 240, tolls: 50, total: 290, perPerson: 72.5 });
  });

  it('doubles distance, fuel and tolls on a round trip', () => {
    expect(calculateTrip({ ...trip, roundTrip: true })).toMatchObject({ km: 800, minutes: 600, tolls: 100, total: 580 });
  });

  it('gives no cost without mileage or price, but keeps distance and time', () => {
    expect(calculateTrip({ ...trip, price: null })).toMatchObject({ km: 400, liters: 40, total: null, perPerson: null });
    expect(calculateTrip({ ...trip, consumption: null })).toMatchObject({ liters: null, total: null });
  });
});

it('estimates the road as 20% longer than the straight line', () => {
  expect(estimateRoadKm(358_000)).toBe(430);
});
