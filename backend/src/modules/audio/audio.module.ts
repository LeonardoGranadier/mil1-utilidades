import { Module } from '@nestjs/common';
import { TranscriptionService } from '../transcription/transcription.service.js';
import { WhisperTranscriptionService } from '../transcription/whisper-transcription.service.js';
import { AudioController } from './audio.controller.js';
import { AudioService } from './audio.service.js';

@Module({
  controllers: [AudioController],
  providers: [AudioService, { provide: TranscriptionService, useClass: WhisperTranscriptionService }],
})
export class AudioModule {}
