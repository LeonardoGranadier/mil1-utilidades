import { IsNotEmpty, IsString } from 'class-validator';

export class UnlockPdfDto {
  @IsString()
  @IsNotEmpty()
  password!: string;
}
