import { Type } from 'class-transformer';
import { IsArray, IsInt, IsString, ValidateNested } from 'class-validator';

class HistoryEntryInput {
  @IsString()
  toolId!: string;

  @IsInt()
  visitedAt!: number;
}

/** Corpo de POST /sync/migrate — chamado uma única vez, no primeiro login,
 * pra trazer o que já estava salvo no `localStorage` (ADR-039) pra conta,
 * sem perguntar (decisão do usuário, ver ADR-040). */
export class MigrateDto {
  @IsArray()
  @IsString({ each: true })
  favorites!: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HistoryEntryInput)
  history!: HistoryEntryInput[];
}
