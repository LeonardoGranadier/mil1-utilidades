import { downloadBlob } from './downloadBlob';

/**
 * Baixa uma string como arquivo .txt no navegador. Não sobe nada ao
 * servidor — o texto já está no cliente (resultado de OCR/transcrição).
 */
export function downloadTextFile(text: string, filename: string): void {
  downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), filename);
}
