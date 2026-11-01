/** Leitura de código de barras no navegador (ADR-087) — nada sai do aparelho.
 *
 * Usa a zxing-wasm (zxing-cpp compilado para WebAssembly), carregada sob
 * demanda: só baixa quando o jsQR não achou QR Code na imagem ou quando a
 * câmera é aberta. O `.wasm` (~418 KB gzip) é **servido pelo nosso próprio
 * site** (vira um arquivo do build via `?url`): o padrão da biblioteca seria
 * buscá-lo num CDN de terceiros (jsDelivr). */

type Zxing = typeof import('zxing-wasm/reader');

let zxingPromise: Promise<Zxing> | null = null;

export function loadZxing(): Promise<Zxing> {
  zxingPromise ??= Promise.all([import('zxing-wasm/reader'), import('zxing-wasm/reader/zxing_reader.wasm?url')]).then(([zxing, wasm]) => {
    zxing.prepareZXingModule({
      overrides: {
        locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? wasm.default : prefix + path),
      },
    });
    return zxing;
  });
  return zxingPromise;
}

export interface DecodedCode {
  text: string;
  /** Formato como a zxing devolve ("QRCode", "EAN13", "ITF"…). */
  format: string;
}

// Todos os códigos de barras lineares (EAN, UPC, Code 128/39/93, ITF,
// Codabar, DataBar) e QR Code — o QR também, porque a zxing às vezes acha
// um QR que o jsQR não achou (foto torta, pouco contraste).
const FORMATS = ['AllLinear', 'QRCode'] as const;

/** Lê um quadro. `tryHarder` é mais lento — usado em imagem enviada, não na
 * câmera (que roda várias vezes por segundo). */
export async function decodeBarcodeImageData(zxing: Zxing, image: ImageData, tryHarder: boolean): Promise<DecodedCode | null> {
  const [result] = await zxing.readBarcodes(image, {
    formats: [...FORMATS],
    tryHarder,
    tryInvert: tryHarder,
    maxNumberOfSymbols: 1,
  });
  return result?.isValid && result.text ? { text: result.text, format: result.format } : null;
}

const FORMAT_LABELS: Record<string, string> = {
  EAN13: 'EAN-13',
  EAN8: 'EAN-8',
  UPCA: 'UPC-A',
  UPCE: 'UPC-E',
  Code128: 'Code 128',
  Code39: 'Code 39',
  Code93: 'Code 93',
  ITF: 'ITF',
  Codabar: 'Codabar',
  DataBar: 'DataBar',
  DataBarOmni: 'DataBar',
  DataBarExp: 'DataBar Expanded',
  DataBarLtd: 'DataBar Limited',
  QRCode: 'QR Code',
};

export function formatLabel(format: string): string {
  return FORMAT_LABELS[format] ?? format;
}
