import { IsOptional, IsString } from 'class-validator';

export class TranscribeAudioDto {
  @IsOptional()
  @IsString()
  language?: string;
}
