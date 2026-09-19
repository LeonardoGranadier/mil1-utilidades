import { Body, Controller, Post, StreamableFile, UploadedFile, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { HeavyJob } from '../../common/decorators/heavy-job.decorator.js';
import { CompressPdfDto } from './dto/compress-pdf.dto.js';
import { SelectPagesDto } from './dto/select-pages.dto.js';
import { SplitPdfDto } from './dto/split-pdf.dto.js';
import { ToImageDto } from './dto/to-image.dto.js';
import { createImageToPdfParseFilePipe, imageToPdfMulterOptions } from './image-to-pdf-upload.config.js';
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

  @Post('split')
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async split(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: SplitPdfDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.split(file, dto.groups);

    return new StreamableFile(result, {
      type: 'application/zip',
      disposition: 'attachment; filename="paginas-separadas.zip"',
    });
  }

  @Post('from-image')
  @UseInterceptors(FileInterceptor('file', imageToPdfMulterOptions))
  async fromImage(@UploadedFile(createImageToPdfParseFilePipe()) file: Express.Multer.File): Promise<StreamableFile> {
    const result = await this.pdfService.fromImage(file);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="imagem.pdf"',
    });
  }

  @Post('to-image')
  @HeavyJob()
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async toImage(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: ToImageDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.toImage(file, dto.page);

    return new StreamableFile(result, {
      type: 'image/png',
      disposition: 'attachment; filename="pagina.png"',
    });
  }

  @Post('compress')
  @HeavyJob()
  @UseInterceptors(FileInterceptor('file', pdfMulterOptions))
  async compress(
    @UploadedFile(createPdfParseFilePipe()) file: Express.Multer.File,
    @Body() dto: CompressPdfDto,
  ): Promise<StreamableFile> {
    const result = await this.pdfService.compress(file, dto.quality);

    return new StreamableFile(result, {
      type: 'application/pdf',
      disposition: 'attachment; filename="comprimido.pdf"',
    });
  }
}
