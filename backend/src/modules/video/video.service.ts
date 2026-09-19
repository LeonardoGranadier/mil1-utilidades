import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { extractAudioFromVideo } from './extract-audio.js';

@Injectable()
export class VideoService {
  private readonly logger = new Logger(VideoService.name);

  async extractAudio(file: Express.Multer.File): Promise<Buffer> {
    try {
      return await extractAudioFromVideo(file.buffer);
    } catch (error) {
      // Detalhe técnico do ffmpeg (ex.: vídeo sem trilha de áudio) só no log interno.
      this.logger.error('Falha ao extrair áudio do vídeo', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível extrair o áudio deste vídeo. Verifique se o arquivo não está corrompido e se possui trilha de áudio.',
      );
    }
  }
}
