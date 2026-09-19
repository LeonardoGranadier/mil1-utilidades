import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { detectAudioType, type DetectedAudioType } from '../../common/validators/detect-audio-type.js';
import { TranscriptionService } from './transcription.service.js';

const OPENAI_TRANSCRIPTION_URL = 'https://api.openai.com/v1/audio/transcriptions';
const MODEL = 'whisper-1';

// A API paga faz o próprio demux por conteúdo, mas espera uma extensão de
// arquivo plausível no multipart — sem isso, formatos que não sejam WAV
// podem ser interpretados errado. Mesmo detector usado no /audio/transcribe
// e /audio/convert (magic bytes, nunca a extensão/Content-Type declarados).
const EXTENSION_BY_TYPE: Record<DetectedAudioType, string> = {
  'audio/mpeg': 'audio.mp3',
  'audio/wav': 'audio.wav',
  'audio/ogg': 'audio.ogg',
  'audio/flac': 'audio.flac',
};

// Upload (rede) + processamento remoto: bem mais rápido que os 300s do
// whisper.cpp local, mas com margem generosa para áudios de até 50MB numa
// conexão lenta.
const TIMEOUT_MS = 120_000;

/**
 * Produção (ADR-021): usa a API paga da OpenAI em vez do whisper.cpp local
 * — só ativa quando TRANSCRIPTION_PROVIDER=openai (ver AudioModule). Em
 * dev, o padrão continua sendo WhisperTranscriptionService (ADR-012), sem
 * custo por uso.
 */
@Injectable()
export class OpenAiTranscriptionService extends TranscriptionService {
  private readonly logger = new Logger(OpenAiTranscriptionService.name);

  async transcribe(audioBuffer: Buffer, language?: string): Promise<string> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Erro de configuração do servidor, não do usuário — nunca expor ao
      // cliente que a key está ausente, só no log interno.
      this.logger.error('OPENAI_API_KEY não configurada, mas TRANSCRIPTION_PROVIDER=openai');
      throw new InternalServerErrorException(
        'Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.',
      );
    }

    const detectedType = detectAudioType(audioBuffer);
    const filename = detectedType ? EXTENSION_BY_TYPE[detectedType] : 'audio.wav';

    const formData = new FormData();
    // Uint8Array.from() em vez de passar o Buffer direto: o tipo de Buffer
    // (ArrayBufferLike, que inclui SharedArrayBuffer) não é aceito por
    // BlobPart — precisa de um Uint8Array<ArrayBuffer> concreto.
    formData.append('file', new Blob([Uint8Array.from(audioBuffer)]), filename);
    formData.append('model', MODEL);
    if (language && language !== 'auto') {
      formData.append('language', language);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(OPENAI_TRANSCRIPTION_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: formData,
        signal: controller.signal,
      });

      if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(`OpenAI respondeu ${response.status}: ${body}`);
      }

      const result = (await response.json()) as { text?: string };
      const text = result.text?.trim();
      if (!text) {
        throw new Error('OpenAI retornou transcrição vazia');
      }

      return text;
    } catch (error) {
      // Detalhe técnico (status HTTP, corpo do erro da OpenAI) só no log
      // interno — a API nunca expõe isso ao cliente, mesmo padrão de
      // WhisperTranscriptionService.
      this.logger.error('Falha ao transcrever áudio via OpenAI', error instanceof Error ? error.message : String(error));
      throw new InternalServerErrorException(
        'Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.',
      );
    } finally {
      clearTimeout(timer);
    }
  }
}
