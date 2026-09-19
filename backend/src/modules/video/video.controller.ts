import { Controller, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createVideoParseFilePipe, videoMulterOptions } from './video-upload.config.js';
import { VideoService } from './video.service.js';

// Prefixo "media" (não "video"): endpoint documentado em SKILL.md §19 como
// POST /api/v1/media/extract-audio.
@Controller('media')
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  @Post('extract-audio')
  @UseInterceptors(FileInterceptor('file', videoMulterOptions))
  async extractAudio(@UploadedFile(createVideoParseFilePipe()) file: Express.Multer.File): Promise<StreamableFile> {
    const result = await this.videoService.extractAudio(file);

    return new StreamableFile(result, {
      type: 'audio/mpeg',
      disposition: 'attachment; filename="audio.mp3"',
    });
  }
}
