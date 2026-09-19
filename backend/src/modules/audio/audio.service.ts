import { Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { type AudioTargetFormat, convertAudio } from './convert-audio.js';
import { TranscriptionQueueService } from './transcription-queue.service.js';

export interface EnqueuedTranscriptionJob {
  jobId: string;
}

export interface TranscriptionJobStatusResponse {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  text?: string;
  message?: string;
}

@Injectable()
export class AudioService {
  private readonly logger = new Logger(AudioService.name);

  constructor(private readonly transcriptionQueueService: TranscriptionQueueService) {}

  async convert(file: Express.Multer.File, format: AudioTargetFormat): Promise<Buffer> {
    try {
      return await convertAudio(file.buffer, format);
    } catch (error) {
      // Detalhe técnico do ffmpeg só no log interno.
      this.logger.error('Falha ao converter áudio', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível converter este áudio. Verifique se o arquivo não está corrompido.',
      );
    }
  }

  async enqueueTranscription(file: Express.Multer.File, language?: string): Promise<EnqueuedTranscriptionJob> {
    const jobId = await this.transcriptionQueueService.enqueue(file.buffer, language);
    return { jobId };
  }

  getTranscriptionJob(jobId: string): TranscriptionJobStatusResponse {
    const record = this.transcriptionQueueService.getStatus(jobId);

    if (!record) {
      throw new NotFoundException('Job de transcrição não encontrado.');
    }

    return { status: record.status, text: record.text, message: record.errorMessage };
  }
}
