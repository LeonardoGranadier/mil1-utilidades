import { IsUrl, MaxLength } from 'class-validator';

export class MediaInfoDto {
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(2048)
  url!: string;
}
