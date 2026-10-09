import { IsIn, IsOptional, IsUrl, Matches, MaxLength } from 'class-validator';

export class CreateMediaDownloadDto {
  // Só o formato básico aqui. Qualquer site é aceito (ADR-071); a
  // proteção contra endereços internos (SSRF) fica no media-api, no nível
  // do socket, porque só lá dá para cobrir redirecionamentos e DNS.
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(2048)
  url!: string;

  @IsIn(['video', 'audio'])
  mediaType!: 'video' | 'audio';

  // Altura exata (uma das `availableHeights` de POST .../info), de 100 a
  // 1080. Se o vídeo não tiver essa altura, o media-api responde 400.
  @IsOptional()
  @Matches(/^(1\d{2}|[2-9]\d{2}|10[0-7]\d|1080)$/, { message: 'quality deve ser uma altura entre 100 e 1080.' })
  quality?: string;
}
