import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ProtectPdfDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  password!: string;
}
