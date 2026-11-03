import { Module } from '@nestjs/common';
import { PdfCompressQueueService } from './pdf-compress-queue.service.js';
import { PdfToImageQueueService } from './pdf-to-image-queue.service.js';
import { PdfController } from './pdf.controller.js';
import { PdfService } from './pdf.service.js';
import { OfficeToPdfQueueService } from './office-to-pdf-queue.service.js';
import { PdfToWordQueueService } from './pdf-to-word-queue.service.js';

@Module({
  controllers: [PdfController],
  providers: [PdfService, PdfCompressQueueService, PdfToImageQueueService, OfficeToPdfQueueService, PdfToWordQueueService],
})
export class PdfModule {}
