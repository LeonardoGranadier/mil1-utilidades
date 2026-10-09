import { Module } from '@nestjs/common';
import { MediaDownloadController } from './media-download.controller.js';
import { MediaDownloadService } from './media-download.service.js';

@Module({
  controllers: [MediaDownloadController],
  providers: [MediaDownloadService],
})
export class MediaDownloadModule {}
