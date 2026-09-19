import { downloadBlob } from './downloadBlob';

describe('downloadBlob', () => {
  it('creates a temporary anchor with the right filename, clicks it, then cleans up', () => {
    const createObjectURL = vi.fn().mockReturnValue('blob:mock-url');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL });

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const blob = new Blob(['conteúdo'], { type: 'text/plain' });
    downloadBlob(blob, 'arquivo.txt');

    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    // Contexto (`this`) da própria chamada espionada, em vez de capturar
    // manualmente numa variável fechada sobre a closure: o tsc não estreita
    // esse tipo de variável de forma confiável (vira "never" no acesso).
    const capturedAnchor = clickSpy.mock.contexts[0] as HTMLAnchorElement;
    expect(capturedAnchor.download).toBe('arquivo.txt');
    expect(capturedAnchor.href).toContain('blob:mock-url');
    // Removido do DOM depois do click (não deixa <a> sobrando na página).
    expect(document.body.contains(capturedAnchor)).toBe(false);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');

    clickSpy.mockRestore();
    vi.unstubAllGlobals();
  });
});
