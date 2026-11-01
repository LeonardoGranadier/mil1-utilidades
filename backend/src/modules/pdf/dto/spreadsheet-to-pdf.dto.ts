import { IsIn, IsOptional } from 'class-validator';

export class SpreadsheetToPdfDto {
  /** Campo de formulário multipart chega sempre como texto — aceita só
   * "true"/"false", sem conversão implícita (ADR-086). */
  @IsOptional()
  @IsIn(['true', 'false'])
  landscape?: 'true' | 'false';
}
