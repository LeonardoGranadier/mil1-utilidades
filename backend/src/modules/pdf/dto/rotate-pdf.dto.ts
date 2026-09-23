import { IsIn } from 'class-validator';

export class RotatePdfDto {
  @IsIn(['90', '180', '270', '-90'])
  angle!: string;
}
