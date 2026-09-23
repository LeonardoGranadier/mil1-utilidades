import { toDataURL } from 'qrcode';

/** Gera um QR Code como PNG (data URL), inteiro local — nenhuma chamada de
 * rede, o texto/link digitado nunca sai do navegador. */
export function generateQrCodeDataUrl(text: string): Promise<string> {
  return toDataURL(text, { width: 320, margin: 2 });
}
