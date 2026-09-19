import { IsNotEmpty, IsString } from 'class-validator';

export class SplitPdfDto {
  @IsString()
  @IsNotEmpty()
  groups!: string;
}
