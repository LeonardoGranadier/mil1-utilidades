import { convertPdfToWord, PDF_TO_WORD_UNAVAILABLE_MESSAGE } from './convert-pdf-to-word.js';

const DOCX = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from('...zip...')]);

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

describe('convertPdfToWord (ADR-093)', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv('PDF_TO_WORD_URL', 'http://pdf-para-word.railway.internal:8080/');
    vi.stubEnv('PDF_TO_WORD_USERNAME', 'mil1');
    vi.stubEnv('PDF_TO_WORD_PASSWORD', 's3gredo');
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('posts the PDF with basic auth and returns the .docx and the mode', async () => {
    fetchMock.mockResolvedValue(new Response(DOCX, { status: 200, headers: { 'x-conversion-mode': 'layout' } }));

    const result = await convertPdfToWord(Buffer.from('%PDF-1.7'));

    expect(result.buffer.equals(DOCX)).toBe(true);
    expect(result.mode).toBe('layout');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://pdf-para-word.railway.internal:8080/convert');
    expect((init.headers as Record<string, string>).Authorization).toBe(`Basic ${Buffer.from('mil1:s3gredo').toString('base64')}`);
    // O nome do usuário nunca vai para o serviço.
    expect(((init.body as FormData).get('file') as File).name).toBe('documento.pdf');
  });

  it('reports the OCR mode', async () => {
    fetchMock.mockResolvedValue(new Response(DOCX, { status: 200, headers: { 'x-conversion-mode': 'ocr' } }));
    expect((await convertPdfToWord(Buffer.from('%PDF-'))).mode).toBe('ocr');
  });

  it.each([
    ['encrypted', 'O PDF está protegido por senha. Remova a senha e tente de novo.'],
    ['too_many_pages', 'O PDF tem mais de 50 páginas.'],
    ['too_many_pages_ocr', 'Este PDF é escaneado (só imagem) e precisa de reconhecimento de texto, que aceita até 20 páginas.'],
    ['empty', 'Não foi encontrado texto neste PDF, nem lendo as imagens.'],
    ['timeout', 'A conversão deste PDF demorou demais. Tente um arquivo com menos páginas.'],
  ])('passes the service message through for a known file problem (%s)', async (code, message) => {
    fetchMock.mockResolvedValue(json({ code, message }, 422));
    await expect(convertPdfToWord(Buffer.from('%PDF-'))).rejects.toThrow(message);
  });

  it('does not pass through an unknown code or a non-JSON 4xx', async () => {
    fetchMock.mockResolvedValueOnce(json({ code: 'algo_novo', message: 'detalhe interno /tmp/x' }, 422));
    await expect(convertPdfToWord(Buffer.from('%PDF-'))).rejects.toThrow('Não foi possível converter este PDF.');
    fetchMock.mockResolvedValueOnce(new Response('<html>erro</html>', { status: 400 }));
    await expect(convertPdfToWord(Buffer.from('%PDF-'))).rejects.toThrow('Não foi possível converter este PDF.');
  });

  it.each([401, 403, 500, 502, 503])('treats %i as the service being unavailable, not a file problem', async (status) => {
    fetchMock.mockResolvedValue(json({ code: 'damaged', message: 'não deveria aparecer' }, status));
    await expect(convertPdfToWord(Buffer.from('%PDF-'))).rejects.toThrow(PDF_TO_WORD_UNAVAILABLE_MESSAGE);
  });

  it('treats a network failure as unavailable', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    await expect(convertPdfToWord(Buffer.from('%PDF-'))).rejects.toThrow(PDF_TO_WORD_UNAVAILABLE_MESSAGE);
  });

  it('rejects a 200 that is not a .docx (ZIP), or that is too large', async () => {
    fetchMock.mockResolvedValueOnce(new Response('não é zip', { status: 200 }));
    await expect(convertPdfToWord(Buffer.from('%PDF-'))).rejects.toThrow('Não foi possível converter este PDF.');
    fetchMock.mockResolvedValueOnce(new Response(DOCX, { status: 200, headers: { 'content-length': String(60 * 1024 * 1024) } }));
    await expect(convertPdfToWord(Buffer.from('%PDF-'))).rejects.toThrow('Não foi possível converter este PDF.');
  });

  it('is unavailable without configuration, without calling the network', async () => {
    vi.stubEnv('PDF_TO_WORD_PASSWORD', '');
    await expect(convertPdfToWord(Buffer.from('%PDF-'))).rejects.toThrow(PDF_TO_WORD_UNAVAILABLE_MESSAGE);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
