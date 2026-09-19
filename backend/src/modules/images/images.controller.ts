import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { HeavyJob } from '../../common/decorators/heavy-job.decorator.js';
import { createImageParseFilePipe, imageMulterOptions } from './image-upload.config.js';
import { ImagesService, type OcrResult, type UploadedImageInfo } from './images.service.js';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', imageMulterOptions))
  upload(@UploadedFile(createImageParseFilePipe()) file: Express.Multer.File): UploadedImageInfo {
    return this.imagesService.describeUpload(file);
  }

  @Post('ocr')
  @HeavyJob()
  @UseInterceptors(FileInterceptor('file', imageMulterOptions))
  ocr(@UploadedFile(createImageParseFilePipe()) file: Express.Multer.File): Promise<OcrResult> {
    return this.imagesService.extractText(file);
  }
}
