import { Body, Controller, Post, StreamableFile, UploadedFile, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { SelectPagesDto } from './dto/select-pages.dto.js';
import { createPdfParseFilePipe, MAX_MERGE_FILES, pdfMulterOptions } from './pdf-upload.config.js';
import { PdfService } from './pdf.service.js';

@Controller('pdf')
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Post('merge')
  @UseInterceptors(FilesInterceptor('files', MAX_MERGE_FILES, pdfMulterOptions))
  async merge(@UploadedFiles(createPdfParseFilePipe()) files: Express.Multer.File[]): Promise<StreamableFile> {
    const merged = await this.pdfService.merge(files);

    return new StreamableFile(merged, {
      type: 'application/pdf',
      disposition: 'attachment; filename="mesclado.pdf"',
    });
  }

  @Post('select-pages')
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async selectPages(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: SelectPagesDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.selectPages(file, dto.pages);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="paginas-selecionadas.pdf"',
    });
  }
}
