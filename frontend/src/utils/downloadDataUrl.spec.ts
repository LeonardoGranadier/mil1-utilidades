import { downloadDataUrl } from './downloadDataUrl';

describe('downloadDataUrl', () => {
  it('creates a temporary anchor with the right filename and href, clicks it, then cleans up', () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    downloadDataUrl('data:image/png;base64,abc123', 'imagem.png');

    expect(clickSpy).toHaveBeenCalledTimes(1);
    const capturedAnchor = clickSpy.mock.contexts[0] as HTMLAnchorElement;
    expect(capturedAnchor.download).toBe('imagem.png');
    expect(capturedAnchor.href).toBe('data:image/png;base64,abc123');
    expect(document.body.contains(capturedAnchor)).toBe(false);

    clickSpy.mockRestore();
  });
});
