import { IsIn, IsOptional, IsUrl, MaxLength } from 'class-validator';

export class CreateMediaDownloadDto {
  // Só o formato básico aqui; quais domínios são aceitos é decisão do
  // media-api (lista de sites permitidos + extrator genérico desligado,
  // ADR-070) — evita duas listas divergindo.
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(2048)
  url!: string;

  @IsIn(['video', 'audio'])
  mediaType!: 'video' | 'audio';

  @IsOptional()
  @IsIn(['360', '480', '720', '1080'])
  quality?: '360' | '480' | '720' | '1080';
}
