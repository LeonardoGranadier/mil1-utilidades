import { IsOptional, Matches } from 'class-validator';

export class ToImageDto {
  @IsOptional()
  @Matches(/^[1-9]\d*$/, { message: 'A página deve ser um número inteiro maior que zero.' })
  page?: string;
}
