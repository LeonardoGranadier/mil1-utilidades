import { IsIn, IsOptional } from 'class-validator';

export class CompressPdfDto {
  @IsOptional()
  @IsIn(['screen', 'ebook', 'printer'])
  quality?: 'screen' | 'ebook' | 'printer';
}
