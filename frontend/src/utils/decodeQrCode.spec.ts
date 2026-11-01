import QRCode from 'qrcode';
import { classifyQrContent, decodeImageData, loadJsQr } from './decodeQrCode';

/** Desenha um QR de verdade (mesma lib do nosso gerador) em pixels RGBA,
 * com zona de silêncio — sem depender de canvas. `inverted` = claro sobre
 * escuro. */
function qrImageData(text: string, { scale = 4, inverted = false } = {}): ImageData {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const quiet = 4;
  const size = (modules.size + quiet * 2) * scale;
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const mx = Math.floor(x / scale) - quiet;
      const my = Math.floor(y / scale) - quiet;
      const dark = mx >= 0 && my >= 0 && mx < modules.size && my < modules.size && modules.get(my, mx) === 1;
      const value = dark !== inverted ? 0 : 255;
      const i = (y * size + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = value;
      data[i + 3] = 255;
    }
  }
  return { data, width: size, height: size, colorSpace: 'srgb' } as ImageData;
}

describe('decodeImageData (ADR-084)', () => {
  it('reads a QR code produced by the same library as our generator', async () => {
    const jsQR = await loadJsQr();
    expect(decodeImageData(jsQR, qrImageData('https://www.mil1utilidades.com.br/'), false)).toBe('https://www.mil1utilidades.com.br/');
  });

  it('reads accents and emoji (UTF-8)', async () => {
    const jsQR = await loadJsQr();
    expect(decodeImageData(jsQR, qrImageData('Promoção de café ☕'), false)).toBe('Promoção de café ☕');
  });

  it('reads a light-on-dark QR code only when inversion is attempted', async () => {
    const jsQR = await loadJsQr();
    const image = qrImageData('invertido', { inverted: true });
    expect(decodeImageData(jsQR, image, false)).toBeNull();
    expect(decodeImageData(jsQR, image, true)).toBe('invertido');
  });

  it('returns null for an image without a QR code', async () => {
    const jsQR = await loadJsQr();
    const blank = { data: new Uint8ClampedArray(100 * 100 * 4).fill(255), width: 100, height: 100 } as ImageData;
    expect(decodeImageData(jsQR, blank, true)).toBeNull();
  });
});

describe('classifyQrContent (ADR-084)', () => {
  it('turns an https URL into a link and exposes the host', () => {
    expect(classifyQrContent('https://exemplo.com.br/cardapio?mesa=4')).toEqual({
      kind: 'url',
      text: 'https://exemplo.com.br/cardapio?mesa=4',
      href: 'https://exemplo.com.br/cardapio?mesa=4',
      host: 'exemplo.com.br',
    });
  });

  it.each(['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'file:///etc/passwd', 'ftp://exemplo.com', 'JAVASCRIPT:alert(1)'])(
    'never makes "%s" a clickable link',
    (text) => {
      expect(classifyQrContent(text).kind).toBe('text');
    },
  );

  it('shows an internationalized lookalike domain as punycode', () => {
    // "аpple" com "а" cirílico — visualmente igual a apple.com.
    const content = classifyQrContent('https://аpple.com/login');
    expect(content).toMatchObject({ kind: 'url', host: 'xn--pple-43d.com' });
  });

  it('keeps text with spaces that starts with http as text', () => {
    expect(classifyQrContent('https://exemplo.com e mais texto').kind).toBe('text');
  });

  it('parses a Wi-Fi QR code', () => {
    expect(classifyQrContent('WIFI:T:WPA;S:Cafe Central;P:senha123;;')).toEqual({
      kind: 'wifi',
      text: 'WIFI:T:WPA;S:Cafe Central;P:senha123;;',
      ssid: 'Cafe Central',
      password: 'senha123',
      security: 'WPA',
      hidden: false,
    });
  });

  it('handles escaped characters and fields in any order in a Wi-Fi QR code', () => {
    expect(classifyQrContent('WIFI:S:Rede\\;Casa;P:a\\:b\\\\c;T:WPA2;H:true;;')).toMatchObject({
      ssid: 'Rede;Casa',
      password: 'a:b\\c',
      security: 'WPA2',
      hidden: true,
    });
  });

  it('treats an open Wi-Fi network (nopass) as having no security', () => {
    expect(classifyQrContent('WIFI:T:nopass;S:Aberta;;')).toMatchObject({ kind: 'wifi', ssid: 'Aberta', security: '', password: '' });
  });

  it('falls back to text for a malformed Wi-Fi string without a network name', () => {
    expect(classifyQrContent('WIFI:T:WPA;P:x;;').kind).toBe('text');
  });

  it('keeps plain text (e.g. a Pix code) as text', () => {
    const pix = '00020126580014BR.GOV.BCB.PIX0136123e4567-e12d-12d3-a456-4266141740005204000053039865802BR5913Fulano6008BRASILIA62070503***6304ABCD';
    expect(classifyQrContent(pix)).toEqual({ kind: 'text', text: pix });
  });
});
