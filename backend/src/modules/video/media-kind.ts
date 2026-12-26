import { detectMediaType, type DetectedMediaKind } from '../../common/validators/detect-media-type.js';
import { probeMediaFile, type MediaProbe } from './probe-media.js';

export interface MediaResult {
  buffer: Buffer;
  contentType: string;
  extension: string;
}

/** Áudio ou vídeo, pelo conteúdo. Um M4A tem a mesma assinatura do MP4, então
 * um "vídeo" sem faixa de vídeo é tratado como áudio. */
export async function mediaKind(buffer: Buffer, filePath: string): Promise<{ kind: DetectedMediaKind; probe: MediaProbe }> {
  const detected = detectMediaType(buffer);
  if (!detected) throw new Error('Arquivo não reconhecido como um áudio ou vídeo válido.');
  const probe = await probeMediaFile(filePath);
  return { kind: detected.kind === 'video' && probe.hasVideo ? 'video' : 'audio', probe };
}

export function resultType(kind: DetectedMediaKind): { contentType: string; extension: string } {
  return kind === 'video' ? { contentType: 'video/mp4', extension: 'mp4' } : { contentType: 'audio/mpeg', extension: 'mp3' };
}
