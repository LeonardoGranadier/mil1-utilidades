export type DetectedAudioType = 'audio/mpeg' | 'audio/wav' | 'audio/ogg' | 'audio/flac';

// MP3: tag "ID3" no início, ou frame sync (11 bits em 1) quando não tem tag.
const ID3_SIGNATURE = Buffer.from('ID3', 'ascii');

// WAV: "RIFF" nos primeiros 4 bytes, "WAVE" nos bytes 8-11 — mesma estrutura
// RIFF do WebP (detect-image-type.ts), container diferente.
const RIFF_SIGNATURE = Buffer.from('RIFF', 'ascii');
const WAVE_SIGNATURE = Buffer.from('WAVE', 'ascii');

// OGG (Vorbis/Opus): assinatura fixa "OggS".
const OGG_SIGNATURE = Buffer.from('OggS', 'ascii');

// FLAC: assinatura fixa "fLaC".
const FLAC_SIGNATURE = Buffer.from('fLaC', 'ascii');

export function detectAudioType(buffer: Buffer): DetectedAudioType | null {
  if (matches(buffer, ID3_SIGNATURE, 0)) {
    return 'audio/mpeg';
  }

  if (buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) {
    return 'audio/mpeg';
  }

  if (matches(buffer, RIFF_SIGNATURE, 0) && matches(buffer, WAVE_SIGNATURE, 8)) {
    return 'audio/wav';
  }

  if (matches(buffer, OGG_SIGNATURE, 0)) {
    return 'audio/ogg';
  }

  if (matches(buffer, FLAC_SIGNATURE, 0)) {
    return 'audio/flac';
  }

  return null;
}

function matches(buffer: Buffer, signature: Buffer, offset: number): boolean {
  if (buffer.length < offset + signature.length) {
    return false;
  }
  return buffer.subarray(offset, offset + signature.length).equals(signature);
}
