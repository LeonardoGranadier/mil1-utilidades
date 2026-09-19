/**
 * Abstração do OCR (SKILL.md §7): o controller/service de imagens depende
 * só desta classe. Trocar de Tesseract para outro provedor no futuro não
 * deve exigir mudar nada fora deste diretório.
 */
export abstract class OcrService {
  abstract extractText(imageBuffer: Buffer): Promise<string>;
}
