import { detectAudioType, type DetectedAudioType } from './detect-audio-type.js';
import { detectVideoType, type DetectedVideoType } from './detect-video-type.js';

export type DetectedMediaKind = 'audio' | 'video';

export interface DetectedMedia {
  kind: DetectedMediaKind;
  type: DetectedAudioType | DetectedVideoType;
}

/** Combina os dois detectores já existentes — usado pelas ferramentas que
 * aceitam tanto áudio quanto vídeo (cortar, ajustar velocidade), evitando
 * duplicar dois formulários/endpoints quase idênticos por tipo de mídia. */
export function detectMediaType(buffer: Buffer): DetectedMedia | null {
  const audioType = detectAudioType(buffer);
  if (audioType) {
    return { kind: 'audio', type: audioType };
  }

  const videoType = detectVideoType(buffer);
  if (videoType) {
    return { kind: 'video', type: videoType };
  }

  return null;
}
