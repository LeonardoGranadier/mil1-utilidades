import { Module } from '@nestjs/common';
import { OpenAiTranscriptionService } from '../transcription/openai-transcription.service.js';
import { TranscriptionService } from '../transcription/transcription.service.js';
import { WhisperTranscriptionService } from '../transcription/whisper-transcription.service.js';
import { AudioConvertQueueService } from './audio-convert-queue.service.js';
import { AudioController } from './audio.controller.js';
import { AudioService } from './audio.service.js';
import { NormalizeAudioQueueService } from './normalize-audio-queue.service.js';
import { SubtitleQueueService } from './subtitle-queue.service.js';
import { TranscriptionJobStore } from './transcription-job-store.service.js';
import { TranscriptionLimitService } from './transcription-limit.service.js';
import { TranscriptionQueueService } from './transcription-queue.service.js';

@Module({
  controllers: [AudioController],
  providers: [
    AudioService,
    AudioConvertQueueService,
    TranscriptionJobStore,
    TranscriptionLimitService,
    TranscriptionQueueService,
    SubtitleQueueService,
    NormalizeAudioQueueService,
    // TRANSCRIPTION_PROVIDER=openai (produção, ADR-021) usa a API paga da
    // OpenAI; qualquer outro valor (padrão, dev local) usa whisper.cpp
    // local (ADR-012) — sem custo por uso enquanto o projeto é desenvolvido.
    {
      provide: TranscriptionService,
      useClass: process.env.TRANSCRIPTION_PROVIDER === 'openai' ? OpenAiTranscriptionService : WhisperTranscriptionService,
    },
  ],
})
export class AudioModule {}
