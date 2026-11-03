import { IsString, IsUrl, MaxLength } from 'class-validator';

// Mensagens em PT (ADR-091): sem `message`, o class-validator responde em
// inglês ("url must be a URL address") e o formulário mostrava isso.
// `max_allowed_length` alto de propósito: o padrão do validator (2084)
// rejeitava URL longa com a mesma mensagem de "URL inválida"; o limite real
// fica no @MaxLength, com mensagem própria.
export const MAX_URL_LENGTH = 8192;

export class CreateShortLinkDto {
  @IsString({ message: 'Informe a URL.' })
  @MaxLength(MAX_URL_LENGTH, { message: `A URL é longa demais (máximo de ${MAX_URL_LENGTH} caracteres).` })
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true, max_allowed_length: 100_000 },
    { message: 'URL inválida. Use um endereço completo, como https://exemplo.com/pagina.' },
  )
  url!: string;
}
