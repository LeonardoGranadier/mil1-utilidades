import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { type AudioTargetFormat, convertAudio } from './convert-audio.js';

@Injectable()
export class AudioService {
  private readonly logger = new Logger(AudioService.name);

  async convert(file: Express.Multer.File, format: AudioTargetFormat): Promise<Buffer> {
    try {
      return await convertAudio(file.buffer, format);
    } catch (error) {
      // Detalhe técnico do ffmpeg só no log interno.
      this.logger.error('Falha ao converter áudio', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível converter este áudio. Verifique se o arquivo não está corrompido.',
      );
    }
  }
}
