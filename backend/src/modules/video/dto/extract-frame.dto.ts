import { IsNotEmpty, IsString } from 'class-validator';

export class ExtractFrameDto {
  @IsString()
  @IsNotEmpty()
  timestamp!: string;
}
