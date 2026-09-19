import { Module } from '@nestjs/common';
import { ImagesController } from './images.controller.js';
import { ImagesService } from './images.service.js';
import { OcrService } from './ocr/ocr.service.js';
import { TesseractOcrService } from './ocr/tesseract-ocr.service.js';

@Module({
  controllers: [ImagesController],
  providers: [ImagesService, { provide: OcrService, useClass: TesseractOcrService }],
})
export class ImagesModule {}
