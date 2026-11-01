/** Leitura de QR Code no navegador (ADR-084) — nada sai do aparelho.
 *
 * A biblioteca (jsQR) é carregada sob demanda, só quando alguém usa o
 * leitor: não entra no pacote principal do site. Código de barras (ADR-087)
 * fica em `decodeBarcode.ts` e só é baixado se o jsQR não achar nada. */

import { type Boleto, parseBoletoBarcode } from './boleto';
import { type DecodedCode, decodeBarcodeImageData, formatLabel, loadZxing } from './decodeBarcode';

type JsQr = typeof import('jsqr').default;

let jsQrPromise: Promise<JsQr> | null = null;

export function loadJsQr(): Promise<JsQr> {
  jsQrPromise ??= import('jsqr').then((module) => module.default);
  return jsQrPromise;
}

/** Decodifica um quadro (imagem ou frame da câmera). `attemptBoth` também
 * tenta com as cores invertidas — QR claro sobre fundo escuro (comum em
 * temas escuros) — ao custo de ~2x o tempo; a câmera usa só a leitura
 * normal, porque roda várias vezes por segundo. */
export function decodeImageData(jsQR: JsQr, image: ImageData, tryInverted: boolean): string | null {
  const result = jsQR(image.data, image.width, image.height, {
    inversionAttempts: tryInverted ? 'attemptBoth' : 'dontInvert',
  });
  return result ? result.data : null;
}

/** Desenha a imagem num canvas com o maior lado limitado a `maxSide` e
 * devolve os pixels. */
function rasterize(source: CanvasImageSource, width: number, height: number, maxSide: number): ImageData {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Seu navegador não permitiu processar a imagem.');
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível abrir essa imagem. Verifique se o arquivo é uma imagem válida.'));
    };
    img.src = url;
  });
}

// Tentativas em tamanhos diferentes: foto grande de celular é lenta no
// tamanho original e às vezes só é achada reduzida; print pequeno precisa
// do tamanho original. Do maior pro menor — o primeiro que achar vence.
const RASTER_SIZES = [2000, 1000, 600];

/** Lê o QR Code ou código de barras de um arquivo de imagem (upload,
 * arrastar ou colar). Primeiro o jsQR (leve, já carregado); se não achar,
 * a zxing-wasm (baixada só agora) procura códigos de barras e QR. `null`
 * quando a imagem abre, mas nenhum código é encontrado. */
export async function decodeQrFromFile(file: Blob): Promise<DecodedCode | null> {
  const [jsQR, img] = await Promise.all([loadJsQr(), loadImage(file)]);
  const width = img.naturalWidth;
  const height = img.naturalHeight;
  const sizes = RASTER_SIZES.filter((size, i) => i === 0 || Math.max(width, height) > size); // menores já tentados no tamanho original
  const rasters = sizes.map((size) => rasterize(img, width, height, size));
  for (const raster of rasters) {
    const text = decodeImageData(jsQR, raster, true);
    if (text !== null) return { text, format: 'QRCode' };
  }
  // Código de barras precisa de resolução: as duas maiores bastam.
  const zxing = await loadZxing();
  for (const raster of rasters.slice(0, 2)) {
    const found = await decodeBarcodeImageData(zxing, raster, true);
    if (found) return found;
  }
  return null;
}

/** Quadro atual da câmera, reduzido (640px para QR, que já basta e é
 * rápido; mais para código de barras longo, como o de boleto). `null` antes
 * do primeiro quadro chegar. */
export function videoFrame(video: HTMLVideoElement, maxSide = 640): ImageData | null {
  if (!video.videoWidth || !video.videoHeight) return null;
  return rasterize(video, video.videoWidth, video.videoHeight, maxSide);
}

export type QrContent =
  | { kind: 'url'; text: string; href: string; host: string }
  | { kind: 'wifi'; text: string; ssid: string; password: string; security: string; hidden: boolean }
  | { kind: 'text'; text: string }
  | { kind: 'boleto'; text: string; boleto: Boleto }
  | { kind: 'barcode'; text: string; format: string };

/** Separa o formato `WIFI:` respeitando os escapes da especificação
 * (`\;`, `\,`, `\:`, `\\`). */
function parseWifi(text: string): QrContent | null {
  if (!/^WIFI:/i.test(text)) return null;
  const fields: Record<string, string> = {};
  let key = '';
  let value = '';
  let readingKey = true;
  for (let i = 5; i < text.length; i++) {
    const char = text[i];
    if (char === '\\' && i + 1 < text.length) {
      if (readingKey) key += text[++i];
      else value += text[++i];
    } else if (readingKey && char === ':') {
      readingKey = false;
    } else if (!readingKey && char === ';') {
      fields[key.toUpperCase()] = value;
      key = '';
      value = '';
      readingKey = true;
    } else if (readingKey) {
      key += char;
    } else {
      value += char;
    }
  }
  if (!readingKey && key) fields[key.toUpperCase()] = value; // último campo sem ";"
  if (!fields.S) return null;
  return {
    kind: 'wifi',
    text,
    ssid: fields.S,
    password: fields.P ?? '',
    security: fields.T && fields.T.toLowerCase() !== 'nopass' ? fields.T.toUpperCase() : '',
    hidden: (fields.H ?? '').toLowerCase() === 'true',
  };
}

/** Classifica o conteúdo lido. Só `http:`/`https:` viram link clicável —
 * `javascript:`, `data:`, `file:` e afins ficam como texto puro (QR Code é
 * vetor conhecido de golpe, o "quishing"). `host` vem do parser de URL, que
 * converte domínio internacional pra punycode (`xn--…`), o que expõe
 * domínios disfarçados com letras parecidas. */
export function classifyQrContent(rawText: string): QrContent {
  const text = rawText.trim();
  const wifi = parseWifi(text);
  if (wifi) return wifi;

  if (/^https?:\/\//i.test(text) && !/\s/.test(text)) {
    try {
      const url = new URL(text);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        return { kind: 'url', text, href: url.href, host: url.host };
      }
    } catch {
      // não é URL válida — cai pra texto
    }
  }
  return { kind: 'text', text };
}

/** Classifica qualquer código lido (ADR-087). QR Code segue as regras do
 * ADR-084 (só `http(s)` vira link). Código de barras **nunca** vira link —
 * é texto puro, com uma exceção útil: boleto (ITF de 44 dígitos com os DVs
 * conferidos) vira linha digitável. */
export function classifyCode(code: DecodedCode): QrContent {
  if (code.format === 'QRCode') return classifyQrContent(code.text);
  const text = code.text.trim();
  if (code.format === 'ITF') {
    const boleto = parseBoletoBarcode(text);
    if (boleto) return { kind: 'boleto', text, boleto };
  }
  return { kind: 'barcode', text, format: formatLabel(code.format) };
}
