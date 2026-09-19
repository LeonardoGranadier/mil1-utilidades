import { Body, Controller, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { HeavyJob } from '../../common/decorators/heavy-job.decorator.js';
import { ConvertVideoDto } from './dto/convert-video.dto.js';
import { createVideoParseFilePipe, videoMulterOptions } from './video-upload.config.js';
import { VideoService } from './video.service.js';

const CONTENT_TYPE_BY_FORMAT = {
  mp4: 'video/mp4',
  webm: 'video/webm',
} as const;

// Prefixo "media" (não "video"): endpoint documentado em SKILL.md §19 como
// POST /api/v1/media/extract-audio.
@Controller('media')
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  @Post('extract-audio')
  @HeavyJob()
  @UseInterceptors(FileInterceptor('file', videoMulterOptions))
  async extractAudio(@UploadedFile(createVideoParseFilePipe()) file: Express.Multer.File): Promise<StreamableFile> {
    const result = await this.videoService.extractAudio(file);

    return new StreamableFile(result, {
      type: 'audio/mpeg',
      disposition: 'attachment; filename="audio.mp3"',
    });
  }

  @Post('convert-video')
  @HeavyJob()
  @UseInterceptors(FileInterceptor('file', videoMulterOptions))
  async convertVideo(
    @UploadedFile(createVideoParseFilePipe()) file: Express.Multer.File,
    @Body() dto: ConvertVideoDto,
  ): Promise<StreamableFile> {
    const result = await this.videoService.convert(file, dto.format, dto.quality);

    return new StreamableFile(result, {
      type: CONTENT_TYPE_BY_FORMAT[dto.format],
      disposition: `attachment; filename="convertido.${dto.format}"`,
    });
  }
}
