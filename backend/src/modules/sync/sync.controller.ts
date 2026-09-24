import { Body, Controller, Delete, Get, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/types.js';
import { MigrateDto } from './dto/migrate.dto.js';
import { ToolIdDto } from './dto/tool-id.dto.js';
import { SyncService } from './sync.service.js';

/** Favoritos/histórico sincronizados por conta (ADR-040) — extensão da
 * versão local em `localStorage` (ADR-039). Toda rota exige login; quem
 * não tem conta continua usando só a versão local, sem nenhuma mudança. */
@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Get('favorites')
  getFavorites(@Req() req: AuthenticatedRequest) {
    return this.syncService.getFavorites(req.user.id);
  }

  @Post('favorites')
  @HttpCode(204)
  async addFavorite(@Req() req: AuthenticatedRequest, @Body() dto: ToolIdDto): Promise<void> {
    await this.syncService.addFavorite(req.user.id, dto.toolId);
  }

  // :toolId vem URL-encoded do cliente (contém "/", ex.: "pdf%2Fcomprimir")
  // — o Express decodifica o parâmetro sozinho sem tratar o "/" codificado
  // como separador de rota.
  @Delete('favorites/:toolId')
  @HttpCode(204)
  async removeFavorite(@Req() req: AuthenticatedRequest, @Param('toolId') toolId: string): Promise<void> {
    await this.syncService.removeFavorite(req.user.id, toolId);
  }

  @Get('history')
  getHistory(@Req() req: AuthenticatedRequest) {
    return this.syncService.getHistory(req.user.id);
  }

  @Post('history')
  @HttpCode(204)
  async recordVisit(@Req() req: AuthenticatedRequest, @Body() dto: ToolIdDto): Promise<void> {
    await this.syncService.recordVisit(req.user.id, dto.toolId);
  }

  @Delete('history')
  @HttpCode(204)
  async clearHistory(@Req() req: AuthenticatedRequest): Promise<void> {
    await this.syncService.clearHistory(req.user.id);
  }

  @Post('migrate')
  @HttpCode(204)
  async migrate(@Req() req: AuthenticatedRequest, @Body() dto: MigrateDto): Promise<void> {
    await this.syncService.migrate(req.user.id, dto.favorites, dto.history);
  }
}
