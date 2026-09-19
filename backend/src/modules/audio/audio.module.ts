import { Module } from '@nestjs/common';
import { TranscriptionService } from '../transcription/transcription.service.js';
import { WhisperTranscriptionService } from '../transcription/whisper-transcription.service.js';
import { AudioController } from './audio.controller.js';
import { AudioService } from './audio.service.js';
import { TranscriptionJobStore } from './transcription-job-store.service.js';
import { TranscriptionQueueService } from './transcription-queue.service.js';

@Module({
  controllers: [AudioController],
  providers: [
    AudioService,
    TranscriptionJobStore,
    TranscriptionQueueService,
    { provide: TranscriptionService, useClass: WhisperTranscriptionService },
  ],
})
export class AudioModule {}
