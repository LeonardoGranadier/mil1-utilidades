import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, StreamableFile } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { EnqueuedJob } from '../../common/queue/job-response.js';
import { CreateMediaDownloadDto } from './dto/create-media-download.dto.js';
import { MediaInfoDto } from './dto/media-info.dto.js';
import { MediaDownloadService, type MediaDownloadStatusResponse, type MediaInfoResponse } from './media-download.service.js';

// Mesmo limite de polling dos outros jobs (ADR-020).
const JOB_ENDPOINT_THROTTLE = { default: { limit: 300, ttl: 60_000 } };

// Mais restrito que o padrão (60/60s): cada pedido gera tráfego real de
// download no servidor (até 500MB por arquivo no media-api) — ADR-070.
const CREATE_THROTTLE = { default: { limit: 10, ttl: 600_000 } };

// Consultar o link é leve (só metadados), mas ainda chama o site de
// origem a cada pedido: limite intermediário.
const INFO_THROTTLE = { default: { limit: 30, ttl: 600_000 } };

// Mesmo prefixo "media" do VideoController, controller separado: este
// módulo não processa nada localmente, só repassa ao media-api.
@Controller('media/download-url')
export class MediaDownloadController {
  constructor(private readonly mediaDownloadService: MediaDownloadService) {}

  @Post()
  @HttpCode(202)
  @Throttle(CREATE_THROTTLE)
  create(@Body() dto: CreateMediaDownloadDto): Promise<EnqueuedJob> {
    return this.mediaDownloadService.enqueue(dto);
  }

  @Post('info')
  @HttpCode(200)
  @Throttle(INFO_THROTTLE)
  getInfo(@Body() dto: MediaInfoDto): Promise<MediaInfoResponse> {
    return this.mediaDownloadService.getInfo(dto.url);
  }

  // Declarado antes de ":jobId" para "sites" não cair na rota do job.
  @Get('sites')
  listSites(): Promise<{ domains: string[] }> {
    return this.mediaDownloadService.listSites();
  }

  // ParseUUIDPipe: o jobId entra na URL da chamada ao media-api, então só
  // passa um UUID de verdade (nada de "../" ou query string).
  @Get(':jobId')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getStatus(@Param('jobId', new ParseUUIDPipe({ version: '4' })) jobId: string): Promise<MediaDownloadStatusResponse> {
    return this.mediaDownloadService.getStatus(jobId);
  }

  @Get(':jobId/result')
  @Throttle(JOB_ENDPOINT_THROTTLE)
  getResult(@Param('jobId', new ParseUUIDPipe({ version: '4' })) jobId: string): Promise<StreamableFile> {
    return this.mediaDownloadService.streamResult(jobId);
  }
}
