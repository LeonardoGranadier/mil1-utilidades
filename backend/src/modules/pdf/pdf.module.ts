import { Module } from '@nestjs/common';
import { PdfCompressQueueService } from './pdf-compress-queue.service.js';
import { PdfToImageQueueService } from './pdf-to-image-queue.service.js';
import { PdfController } from './pdf.controller.js';
import { PdfService } from './pdf.service.js';

@Module({
  controllers: [PdfController],
  providers: [PdfService, PdfCompressQueueService, PdfToImageQueueService],
})
export class PdfModule {}
