import * as downloadBlobModule from './downloadBlob';
import { downloadTextFile } from './downloadText';

describe('downloadTextFile', () => {
  it('wraps the text in a text/plain Blob and delegates to downloadBlob', async () => {
    const downloadBlobSpy = vi.spyOn(downloadBlobModule, 'downloadBlob').mockImplementation(() => {});

    downloadTextFile('conteúdo extraído', 'resultado.txt');

    expect(downloadBlobSpy).toHaveBeenCalledTimes(1);
    const [blob, filename] = downloadBlobSpy.mock.calls[0]!;
    expect(filename).toBe('resultado.txt');
    expect(blob.type).toBe('text/plain;charset=utf-8');
    expect(await blob.text()).toBe('conteúdo extraído');

    downloadBlobSpy.mockRestore();
  });
});
