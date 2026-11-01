/** Leitura de QR Code no navegador (ADR-084) — nada sai do aparelho.
 *
 * A biblioteca (jsQR) é carregada sob demanda, só quando alguém usa o
 * leitor: não entra no pacote principal do site. */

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

/** Lê o QR Code de um arquivo de imagem (upload, arrastar ou colar). `null`
 * quando a imagem abre, mas nenhum QR Code é encontrado. */
export async function decodeQrFromFile(file: Blob): Promise<string | null> {
  const [jsQR, img] = await Promise.all([loadJsQr(), loadImage(file)]);
  const width = img.naturalWidth;
  const height = img.naturalHeight;
  for (const size of RASTER_SIZES) {
    if (size !== RASTER_SIZES[0] && Math.max(width, height) <= size) continue; // já tentado no tamanho original
    const text = decodeImageData(jsQR, rasterize(img, width, height, size), true);
    if (text !== null) return text;
  }
  return null;
}

/** Lê um frame da câmera. Reduzido a 640px — rápido o bastante pra rodar
 * várias vezes por segundo, e QR apontado pra câmera ocupa boa parte do
 * quadro. */
export function decodeQrFromVideo(jsQR: JsQr, video: HTMLVideoElement): string | null {
  if (!video.videoWidth || !video.videoHeight) return null;
  return decodeImageData(jsQR, rasterize(video, video.videoWidth, video.videoHeight, 640), false);
}

export type QrContent =
  | { kind: 'url'; text: string; href: string; host: string }
  | { kind: 'wifi'; text: string; ssid: string; password: string; security: string; hidden: boolean }
  | { kind: 'text'; text: string };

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
