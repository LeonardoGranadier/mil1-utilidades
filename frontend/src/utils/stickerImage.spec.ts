import { encodeUnderLimit, fitInSquare } from './stickerImage';

const blob = (size: number, type = 'image/webp') => new Blob([new Uint8Array(size)], { type });

describe('fitInSquare', () => {
  it('shows the whole image, centered, inside the margin', () => {
    expect(fitInSquare(960, 480, 512, 'contain', 16)).toEqual({ x: 16, y: 136, width: 480, height: 240 });
  });
  it('fills the square, cropping what is left over', () => {
    expect(fitInSquare(1024, 512, 512, 'cover')).toEqual({ x: -256, y: 0, width: 1024, height: 512 });
  });
});

describe('encodeUnderLimit', () => {
  it('lowers the quality until it fits', async () => {
    const encode = vi.fn(async (quality: number) => blob(quality * 200));
    const result = await encodeUnderLimit(encode, 100);
    expect(result.size).toBeLessThanOrEqual(100);
    expect(encode).toHaveBeenCalledTimes(4);
  });
  it('reports a browser that cannot write WebP', async () => {
    await expect(encodeUnderLimit(async () => blob(1, 'image/png'))).rejects.toMatchObject({ code: 'unsupported' });
  });
  it('reports an image that never fits', async () => {
    await expect(encodeUnderLimit(async () => blob(101), 100)).rejects.toMatchObject({ code: 'too-large' });
  });
});
