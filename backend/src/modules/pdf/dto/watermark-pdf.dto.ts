import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class WatermarkPdfDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  text!: string;
}
