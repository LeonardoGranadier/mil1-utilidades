import { IsNotEmpty, IsString } from 'class-validator';

export class SelectPagesDto {
  @IsString()
  @IsNotEmpty()
  pages!: string;
}
