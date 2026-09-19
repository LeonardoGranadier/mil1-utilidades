import { IsIn, IsOptional } from 'class-validator';

export class ConvertVideoDto {
  @IsIn(['mp4', 'webm'])
  format!: 'mp4' | 'webm';

  @IsOptional()
  @IsIn(['low', 'medium', 'high'])
  quality?: 'low' | 'medium' | 'high';
}
