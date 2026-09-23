import { canvasToBlob, extensionForMimeType, safeOutputMimeType } from './canvasToBlob';

function realCanvas(width = 4, height = 4): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ff0000';
  ctx.fillRect(0, 0, width, height);
  return canvas;
}

describe('canvasToBlob', () => {
  it('produces a real PNG blob from a real canvas', async () => {
    const blob = await canvasToBlob(realCanvas(), 'image/png');
    expect(blob.type).toBe('image/png');
    expect(blob.size).toBeGreaterThan(0);
  });

  it('produces a real JPEG blob with a quality parameter', async () => {
    const blob = await canvasToBlob(realCanvas(), 'image/jpeg', 0.5);
    expect(blob.type).toBe('image/jpeg');
    expect(blob.size).toBeGreaterThan(0);
  });
});

describe('safeOutputMimeType', () => {
  it('preserves JPEG/PNG/WebP', () => {
    expect(safeOutputMimeType('image/jpeg')).toBe('image/jpeg');
    expect(safeOutputMimeType('image/png')).toBe('image/png');
    expect(safeOutputMimeType('image/webp')).toBe('image/webp');
  });

  it('falls back to PNG for anything else', () => {
    expect(safeOutputMimeType('image/gif')).toBe('image/png');
    expect(safeOutputMimeType('')).toBe('image/png');
  });
});

describe('extensionForMimeType', () => {
  it('maps each known mime type to its extension', () => {
    expect(extensionForMimeType('image/jpeg')).toBe('jpg');
    expect(extensionForMimeType('image/webp')).toBe('webp');
    expect(extensionForMimeType('image/png')).toBe('png');
    expect(extensionForMimeType('image/gif')).toBe('png');
  });
});
