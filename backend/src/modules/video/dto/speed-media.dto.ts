import { Matches } from 'class-validator';

// Vem como string (multipart/form-data sempre manda texto). O intervalo
// 0,5-2 é conferido no controller (MIN_SPEED/MAX_SPEED).
export class SpeedMediaDto {
  @Matches(/^\d{1,2}([.,]\d{1,6})?$/, { message: 'O fator de velocidade deve ser um número, como 1,5.' })
  factor!: string;
}
