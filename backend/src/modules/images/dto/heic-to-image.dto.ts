import { IsIn, IsOptional } from 'class-validator';

export class HeicToImageDto {
  @IsOptional()
  @IsIn(['jpeg', 'png'])
  format?: 'jpeg' | 'png';
}
