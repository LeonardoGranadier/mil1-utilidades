import JsBarcode from 'jsbarcode';

export type BarcodeFormat = 'CODE128' | 'EAN13' | 'EAN8' | 'UPC';

/**
 * Gera um código de barras como PNG (data URL) desenhando num
 * `<canvas>` fora da tela — tudo local, nenhuma chamada de rede.
 * `JsBarcode` lança uma exceção síncrona quando o texto não é compatível
 * com o formato escolhido (ex.: EAN-13 exige 12-13 dígitos numéricos).
 */
export function generateBarcodeDataUrl(text: string, format: BarcodeFormat): string {
  const canvas = document.createElement('canvas');
  JsBarcode(canvas, text, {
    format,
    width: 2,
    height: 90,
    displayValue: true,
    margin: 12,
  });
  return canvas.toDataURL('image/png');
}
