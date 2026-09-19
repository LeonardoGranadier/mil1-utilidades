import { IsUrl } from 'class-validator';

export class CreateShortLinkDto {
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  url!: string;
}
