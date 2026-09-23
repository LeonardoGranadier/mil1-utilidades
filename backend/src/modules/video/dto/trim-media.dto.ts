import { IsNotEmpty, IsString } from 'class-validator';

export class TrimMediaDto {
  @IsString()
  @IsNotEmpty()
  start!: string;

  @IsString()
  @IsNotEmpty()
  end!: string;
}
