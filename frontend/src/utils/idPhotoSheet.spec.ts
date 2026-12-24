import { cropFor, layoutSheet, mmToPx, PAPERS, PHOTO_SIZES, type PaperId, type PhotoSizeId } from './idPhotoSheet';

describe('layoutSheet', () => {
  it.each([
    ['3x4', '10x15', 8],
    ['5x7', '10x15', 2],
    ['2x2', '10x15', 2],
    ['3x4', 'a4', 36],
  ] as const)('fits %s on %s', (size, paper, count) => {
    expect(layoutSheet(size, paper)).toHaveLength(count);
  });

  it('keeps every photo inside the margins', () => {
    for (const size of Object.keys(PHOTO_SIZES) as PhotoSizeId[]) {
      for (const paper of Object.keys(PAPERS) as PaperId[]) {
        for (const { x, y } of layoutSheet(size, paper)) {
          expect(x).toBeGreaterThanOrEqual(PAPERS[paper].margin);
          expect(y).toBeGreaterThanOrEqual(PAPERS[paper].margin);
          expect(x + PHOTO_SIZES[size].width).toBeLessThanOrEqual(PAPERS[paper].width - PAPERS[paper].margin);
          expect(y + PHOTO_SIZES[size].height).toBeLessThanOrEqual(PAPERS[paper].height - PAPERS[paper].margin);
        }
      }
    }
  });
});

describe('cropFor', () => {
  it('uses the largest 3x4 area, centered', () => {
    expect(cropFor(1000, 800, '3x4', { zoom: 1, x: 50, y: 50 })).toEqual({ x: 200, y: 0, width: 600, height: 800 });
  });
  it('never leaves the image', () => {
    expect(cropFor(600, 800, '3x4', { zoom: 2, x: 100, y: 100 })).toEqual({ x: 300, y: 400, width: 300, height: 400 });
  });
});

it('converts millimeters to pixels at 300 dpi', () => {
  expect([mmToPx(30), mmToPx(40), mmToPx(150)]).toEqual([354, 472, 1772]);
});
