import { IsNotEmpty, IsString } from 'class-validator';

/** Usado por favoritar (POST /sync/favorites) e registrar visita (POST
 * /sync/history) — os dois só precisam do id "categoriaId/ferramentaId". */
export class ToolIdDto {
  @IsString()
  @IsNotEmpty()
  toolId!: string;
}
