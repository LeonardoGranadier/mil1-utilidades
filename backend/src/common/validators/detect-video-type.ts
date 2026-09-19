export type DetectedVideoType = 'video/mp4' | 'video/webm';

// MP4/MOV (ISO-BMFF): bytes 4-7 são o box type "ftyp" — o tamanho do
// primeiro box (4 bytes) varia, então não dá para checar um prefixo fixo
// como PNG/PDF; precisa olhar o offset 4.
const FTYP_OFFSET = 4;
const FTYP_BYTES = Buffer.from('ftyp', 'ascii');

// WebM (baseado em Matroska/EBML): assinatura fixa no início do arquivo.
const WEBM_SIGNATURE = Buffer.from([0x1a, 0x45, 0xdf, 0xa3]);

export function detectVideoType(buffer: Buffer): DetectedVideoType | null {
  if (buffer.length >= WEBM_SIGNATURE.length && buffer.subarray(0, WEBM_SIGNATURE.length).equals(WEBM_SIGNATURE)) {
    return 'video/webm';
  }

  if (buffer.length >= FTYP_OFFSET + FTYP_BYTES.length) {
    const candidate = buffer.subarray(FTYP_OFFSET, FTYP_OFFSET + FTYP_BYTES.length);
    if (candidate.equals(FTYP_BYTES)) {
      return 'video/mp4';
    }
  }

  return null;
}
