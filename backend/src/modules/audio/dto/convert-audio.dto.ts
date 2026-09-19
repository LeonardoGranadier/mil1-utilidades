import { IsIn } from 'class-validator';

export class ConvertAudioDto {
  @IsIn(['mp3', 'wav', 'ogg'])
  format!: 'mp3' | 'wav' | 'ogg';
}
