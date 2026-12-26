import type { GeoPoint } from './worldProjection';

export interface StationPosition extends GeoPoint {
  /** km */
  altitude: number;
  /** km/h */
  velocity: number;
  daylight: boolean;
}

interface RawPosition {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
  visibility: string;
}

export function parsePosition(raw: RawPosition): StationPosition {
  const values = [raw?.latitude, raw?.longitude, raw?.altitude, raw?.velocity];
  if (!values.every((value) => Number.isFinite(value))) throw new Error('Unexpected ISS format');
  return {
    latitude: raw.latitude,
    longitude: raw.longitude,
    altitude: raw.altitude,
    velocity: raw.velocity,
    daylight: raw.visibility === 'daylight',
  };
}

// Uma volta leva cerca de 93 minutos. A API aceita 10 instantes por pedido.
const ORBIT_SECONDS = 93 * 60;
const TRACK_POINTS = 30;
export const POINTS_PER_REQUEST = 10;

/** Instantes, em segundos, da próxima volta a partir de `now`, em grupos do
 * tamanho que a API aceita. */
export function nextOrbitTimestamps(now: number): number[][] {
  const all = Array.from({ length: TRACK_POINTS }, (_, index) => Math.round(now + (index * ORBIT_SECONDS) / (TRACK_POINTS - 1)));
  return Array.from({ length: TRACK_POINTS / POINTS_PER_REQUEST }, (_, group) =>
    all.slice(group * POINTS_PER_REQUEST, (group + 1) * POINTS_PER_REQUEST),
  );
}
