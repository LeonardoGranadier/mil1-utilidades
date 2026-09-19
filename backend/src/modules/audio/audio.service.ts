import { Injectable, NotFoundException } from '@nestjs/common';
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
  constructor(private readonly transcriptionQueueService: TranscriptionQueueService) {}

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
