import { Transform } from 'class-transformer';
import { IsOptional, Matches } from 'class-validator';

export class TranscribeAudioDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @Matches(/^([a-z]{2}|auto)$/, { message: 'O idioma deve ser um código de duas letras, como pt ou en.' })
  language?: string;
}
