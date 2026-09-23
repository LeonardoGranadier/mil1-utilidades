import { Injectable, NotFoundException } from '@nestjs/common';
import { SubtitleQueueService } from './subtitle-queue.service.js';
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
  constructor(
    private readonly transcriptionQueueService: TranscriptionQueueService,
    private readonly subtitleQueueService: SubtitleQueueService,
  ) {}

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

  async enqueueSubtitle(file: Express.Multer.File, language?: string): Promise<EnqueuedTranscriptionJob> {
    const jobId = await this.subtitleQueueService.enqueue(file.buffer, language);
    return { jobId };
  }

  // Mesmo formato de resposta da transcrição (`text`/`message`) — aqui
  // `text` é o conteúdo do .srt, não uma frase corrida.
  getSubtitleJob(jobId: string): TranscriptionJobStatusResponse {
    const record = this.subtitleQueueService.getStatus(jobId);

    if (!record) {
      throw new NotFoundException('Job de legenda não encontrado.');
    }

    return { status: record.status, text: record.text, message: record.errorMessage };
  }
}
