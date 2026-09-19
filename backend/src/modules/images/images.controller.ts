import { Controller, MaxFileSizeValidator, ParseFilePipe, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ImageSignatureValidator } from '../../common/validators/image-signature.validator.js';
import { ImagesService, type UploadedImageInfo } from './images.service.js';

// Ponto de partida; ajustar com uso real medido (SKILL.md §95 — não otimizar
// nem limitar prematuramente sem dado real).
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      // memoryStorage: o arquivo nunca toca o disco. Nada para limpar depois,
      // nenhum caminho construído com nome vindo do usuário (path traversal
      // fica impossível porque não existe path nenhum).
      storage: memoryStorage(),
      limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
    }),
  )
  upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_UPLOAD_BYTES }),
          new ImageSignatureValidator({ allowed: ['image/jpeg', 'image/png', 'image/webp'] }),
        ],
      }),
    )
    file: Express.Multer.File,
  ): UploadedImageInfo {
    return this.imagesService.describeUpload(file);
  }
}
