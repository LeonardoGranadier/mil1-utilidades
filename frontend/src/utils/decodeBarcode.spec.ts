import { readFileSync } from 'node:fs';
import path from 'node:path';
import { decodeBarcodeImageData, formatLabel, loadZxing } from './decodeBarcode';
import { classifyCode } from './decodeQrCode';

// Padrões do ITF (Interleaved 2 of 5): N = estreito, W = largo.
const ITF_DIGITS = ['NNWWN', 'WNNNW', 'NWNNW', 'WWNNN', 'NNWNW', 'WNWNN', 'NWWNN', 'NNNWW', 'WNNWN', 'NWNWN'];

/** Desenha um ITF à mão, pela especificação — independente do gerador da
 * própria zxing. Retorna larguras alternadas barra/espaço. */
function itfWidths(digits: string, narrow = 2, wide = 6): number[] {
  const w = (c: string) => (c === 'W' ? wide : narrow);
  const widths = [narrow, narrow, narrow, narrow]; // início: barra, espaço, barra, espaço
  for (let i = 0; i < digits.length; i += 2) {
    const bars = ITF_DIGITS[Number(digits[i])];
    const spaces = ITF_DIGITS[Number(digits[i + 1])];
    for (let k = 0; k < 5; k++) widths.push(w(bars[k]), w(spaces[k]));
  }
  widths.push(wide, narrow, narrow); // fim: barra larga, espaço, barra
  return widths;
}

function barcodeImage(widths: number[], height = 80, quiet = 40): ImageData {
  const width = widths.reduce((a, b) => a + b, 0) + quiet * 2;
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  let x = quiet;
  widths.forEach((barWidth, i) => {
    if (i % 2 === 0) {
      for (let dx = 0; dx < barWidth; dx++) {
        for (let y = 0; y < height; y++) {
          const p = (y * width + x + dx) * 4;
          data[p] = data[p + 1] = data[p + 2] = 0;
        }
      }
    }
    x += barWidth;
  });
  return { data, width, height, colorSpace: 'srgb' } as ImageData;
}

const BOLETO = '00193373700000001000500940144816060680935031';

describe('decodeBarcodeImageData (ADR-087, zxing-wasm real)', () => {
  beforeAll(async () => {
    // No navegador o .wasm vem do build (locateFile); aqui, do node_modules.
    const zxing = await loadZxing();
    const wasm = readFileSync(path.join(process.cwd(), 'node_modules/zxing-wasm/dist/reader/zxing_reader.wasm'));
    zxing.prepareZXingModule({ overrides: { wasmBinary: wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength) as ArrayBuffer } });
  });

  it('reads a hand-drawn boleto ITF and turns it into the digitable line', async () => {
    const found = await decodeBarcodeImageData(await loadZxing(), barcodeImage(itfWidths(BOLETO)), true);
    expect(found).toEqual({ text: BOLETO, format: 'ITF' });
    expect(classifyCode(found!)).toMatchObject({
      kind: 'boleto',
      boleto: { digitableLine: '00190.50095 40144.816069 06809.350314 3 37370000000100' },
    });
  });

  it('also reads it in the faster camera mode (no tryHarder)', async () => {
    expect(await decodeBarcodeImageData(await loadZxing(), barcodeImage(itfWidths(BOLETO)), false)).toEqual({ text: BOLETO, format: 'ITF' });
  });

  it('returns null for a blank image', async () => {
    const blank = { data: new Uint8ClampedArray(200 * 80 * 4).fill(255), width: 200, height: 80 } as ImageData;
    expect(await decodeBarcodeImageData(await loadZxing(), blank, true)).toBeNull();
  });
});

describe('classifyCode (ADR-087)', () => {
  it('keeps QR codes on the ADR-084 rules (http(s) becomes a link)', () => {
    expect(classifyCode({ text: 'https://exemplo.com', format: 'QRCode' })).toMatchObject({ kind: 'url' });
  });

  it('never makes a barcode a link and labels its format', () => {
    expect(classifyCode({ text: 'https://exemplo.com', format: 'Code128' })).toEqual({ kind: 'barcode', text: 'https://exemplo.com', format: 'Code 128' });
    expect(classifyCode({ text: '7891000315507', format: 'EAN13' })).toEqual({ kind: 'barcode', text: '7891000315507', format: 'EAN-13' });
  });

  it('only treats ITF as a boleto, and only with valid check digits', () => {
    expect(classifyCode({ text: BOLETO, format: 'Code128' }).kind).toBe('barcode');
    expect(classifyCode({ text: `${BOLETO.slice(0, 43)}2`, format: 'ITF' }).kind).toBe('barcode');
  });

  it('falls back to the raw format name when unknown', () => {
    expect(formatLabel('MicroQRCode')).toBe('MicroQRCode');
  });
});
