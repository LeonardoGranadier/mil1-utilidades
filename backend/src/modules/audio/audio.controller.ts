import { Body, Controller, Post, StreamableFile, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { HeavyJob } from '../../common/decorators/heavy-job.decorator.js';
import { audioMulterOptions, createAudioParseFilePipe } from './audio-upload.config.js';
import { AudioService, type TranscriptionResult } from './audio.service.js';
import { ConvertAudioDto } from './dto/convert-audio.dto.js';
import { TranscribeAudioDto } from './dto/transcribe-audio.dto.js';

const CONTENT_TYPE_BY_FORMAT = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
} as const;

@Controller('audio')
export class AudioController {
  constructor(private readonly audioService: AudioService) {}

  @Post('convert')
  @HeavyJob()
  @UseInterceptors(FileInterceptor('file', audioMulterOptions))
  async convert(
    @UploadedFile(createAudioParseFilePipe()) file: Express.Multer.File,
    @Body() dto: ConvertAudioDto,
  ): Promise<StreamableFile> {
    const result = await this.audioService.convert(file, dto.format);

    return new StreamableFile(result, {
      type: CONTENT_TYPE_BY_FORMAT[dto.format],
      disposition: `attachment; filename="convertido.${dto.format}"`,
    });
  }

  @Post('transcribe')
  @HeavyJob()
  @UseInterceptors(FileInterceptor('file', audioMulterOptions))
  transcribe(
    @UploadedFile(createAudioParseFilePipe()) file: Express.Multer.File,
    @Body() dto: TranscribeAudioDto,
  ): Promise<TranscriptionResult> {
    return this.audioService.transcribe(file, dto.language);
  }
}
