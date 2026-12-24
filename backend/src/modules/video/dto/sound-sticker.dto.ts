import { Type } from 'class-transformer';
import { IsNumber, Max, Min } from 'class-validator';
import { MAX_STICKER_SECONDS, MIN_STICKER_SECONDS } from '../sound-sticker.js';

const DURATION_MESSAGE = `A duração deve ficar entre ${MIN_STICKER_SECONDS} e ${MAX_STICKER_SECONDS} segundos.`;
const START_MESSAGE = 'O início deve ser um número de segundos a partir de 0.';

// Multipart sempre manda texto; `@Type` converte antes de validar.
export class SoundStickerDto {
  @Type(() => Number)
  @IsNumber({}, { message: START_MESSAGE })
  @Min(0, { message: START_MESSAGE })
  @Max(86_400, { message: START_MESSAGE })
  start = 0;

  @Type(() => Number)
  @IsNumber({}, { message: DURATION_MESSAGE })
  @Min(MIN_STICKER_SECONDS, { message: DURATION_MESSAGE })
  @Max(MAX_STICKER_SECONDS, { message: DURATION_MESSAGE })
  duration = 5;
}
