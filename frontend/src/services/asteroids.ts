import { apiGet } from './api';

export interface Asteroid {
  id: string;
  name: string;
  /** Maior aproximação, em UTC (ISO). */
  time: string;
  /** Margem de erro do horário, em minutos. */
  timeMargin: number;
  /** Quilômetros. */
  distance: number;
  minDistance: number;
  maxDistance: number;
  /** km/s */
  speed: number;
  /** Diâmetro em metros; iguais quando foi medido. */
  size: { min: number; max: number } | null;
}

export const getAsteroids = () => apiGet<Asteroid[]>('/astronomy/asteroids');
