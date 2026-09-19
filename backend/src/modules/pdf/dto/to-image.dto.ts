import { IsOptional, Matches } from 'class-validator';

export class ToImageDto {
  @IsOptional()
  @Matches(/^[1-9]\d*$/, { message: 'page deve ser um número inteiro positivo.' })
  page?: string;
}
