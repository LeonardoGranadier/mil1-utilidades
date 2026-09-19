import { Module } from '@nestjs/common';
import { VideoController } from './video.controller.js';
import { VideoConvertQueueService } from './video-convert-queue.service.js';
import { VideoExtractAudioQueueService } from './video-extract-audio-queue.service.js';

@Module({
  controllers: [VideoController],
  providers: [VideoExtractAudioQueueService, VideoConvertQueueService],
})
export class VideoModule {}
