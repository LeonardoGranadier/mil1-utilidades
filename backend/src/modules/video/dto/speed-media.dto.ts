import { IsNumberString } from 'class-validator';

// Vem como string (multipart/form-data sempre manda texto) — convertido
// pra número no service, que também valida o intervalo 0.5-2.0 (ver
// speed-media.ts, MIN_SPEED/MAX_SPEED).
export class SpeedMediaDto {
  @IsNumberString()
  factor!: string;
}
