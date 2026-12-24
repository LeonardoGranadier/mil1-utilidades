import { Module } from '@nestjs/common';
import { ExtractFrameQueueService } from './extract-frame-queue.service.js';
import { MergeMediaQueueService } from './merge-media-queue.service.js';
import { MuteVideoQueueService } from './mute-video-queue.service.js';
import { SoundStickerQueueService } from './sound-sticker-queue.service.js';
import { SpeedMediaQueueService } from './speed-media-queue.service.js';
import { TrimMediaQueueService } from './trim-media-queue.service.js';
import { VideoController } from './video.controller.js';
import { VideoConvertQueueService } from './video-convert-queue.service.js';
import { VideoExtractAudioQueueService } from './video-extract-audio-queue.service.js';
import { VideoToGifQueueService } from './video-to-gif-queue.service.js';

@Module({
  controllers: [VideoController],
  providers: [
    VideoExtractAudioQueueService,
    VideoConvertQueueService,
    TrimMediaQueueService,
    MergeMediaQueueService,
    VideoToGifQueueService,
    ExtractFrameQueueService,
    MuteVideoQueueService,
    SpeedMediaQueueService,
    SoundStickerQueueService,
  ],
})
export class VideoModule {}
