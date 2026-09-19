import { Body, Controller, Get, HttpCode, Param, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { HeavyJob } from '../../common/decorators/heavy-job.decorator.js';
import { audioMulterOptions, createAudioParseFilePipe } from './audio-upload.config.js';
import { AudioService, type EnqueuedTranscriptionJob, type TranscriptionJobStatusResponse } from './audio.service.js';
import { ConvertAudioDto } from './dto/convert-audio.dto.js';
import { TranscribeAudioDto } from './dto/transcribe-audio.dto.js';

const CONTENT_TYPE_BY_FORMAT = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
} as const;

@Controller('audio')
export class AudioController {
  constructor(private readonly audioService: AudioService) {}

  @Post('convert')
  @HeavyJob()
  @UseInterceptors(FileInterceptor('file', audioMulterOptions))
  async convert(
    @UploadedFile(createAudioParseFilePipe()) file: Express.Multer.File,
    @Body() dto: ConvertAudioDto,
  ): Promise<StreamableFile> {
    const result = await this.audioService.convert(file, dto.format);

    return new StreamableFile(result, {
      type: CONTENT_TYPE_BY_FORMAT[dto.format],
      disposition: `attachment; filename="convertido.${dto.format}"`,
    });
  }

  // Sem @HeavyJob() aqui (ADR-013): esta rota só enfileira, rápida — o
  // trabalho pesado de verdade agora roda no worker do BullMQ, protegido
  // pelo próprio `concurrency` da fila (ADR-019), não pelo limitador
  // síncrono de requisições.
  @Post('transcribe')
  @HttpCode(202)
  @UseInterceptors(FileInterceptor('file', audioMulterOptions))
  transcribe(
    @UploadedFile(createAudioParseFilePipe()) file: Express.Multer.File,
    @Body() dto: TranscribeAudioDto,
  ): Promise<EnqueuedTranscriptionJob> {
    return this.audioService.enqueueTranscription(file, dto.language);
  }

  // Limite global (ADR-016, 60/60s) rejeitaria uma transcrição legítima que
  // demore mais de ~90s (o cliente faz polling a cada ~1.5s) — descoberto
  // testando o fluxo completo de verdade, não só no papel. Consultar status
  // do próprio job é uma operação barata (leitura em memória) e o padrão de
  // acesso esperado é polling frequente, não abuso — tier próprio e mais
  // generoso.
  @Get('transcribe/:jobId')
  @Throttle({ default: { limit: 300, ttl: 60_000 } })
  getTranscriptionStatus(@Param('jobId') jobId: string): TranscriptionJobStatusResponse {
    return this.audioService.getTranscriptionJob(jobId);
  }
}
