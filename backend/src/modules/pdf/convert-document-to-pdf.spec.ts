import { convertDocumentToPdf, CONVERTER_UNAVAILABLE_MESSAGE } from './convert-document-to-pdf.js';

const PDF = Buffer.from('%PDF-1.7\n...conteudo...');

describe('convertDocumentToPdf (ADR-085/086)', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv('GOTENBERG_URL', 'http://gotenberg.railway.internal:3000/');
    vi.stubEnv('GOTENBERG_USERNAME', 'mil1');
    vi.stubEnv('GOTENBERG_PASSWORD', 's3gredo');
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('posts the file to the LibreOffice route with basic auth and returns the PDF', async () => {
    fetchMock.mockResolvedValue(new Response(PDF, { status: 200, headers: { 'content-type': 'application/pdf' } }));

    const result = await convertDocumentToPdf(Buffer.from('docx bytes'), 'docx');

    expect(result.equals(PDF)).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://gotenberg.railway.internal:3000/forms/libreoffice/convert');
    expect((init.headers as Record<string, string>).Authorization).toBe(`Basic ${Buffer.from('mil1:s3gredo').toString('base64')}`);
    const file = (init.body as FormData).get('files') as File;
    // Extensão vem do tipo detectado pelo conteúdo, nunca do nome do usuário.
    expect(file.name).toBe('documento.docx');
  });

  it.each(['doc', 'odt', 'xlsx', 'xls', 'ods', 'pptx', 'ppt', 'odp'] as const)('names the file by the detected type (%s)', async (type) => {
    fetchMock.mockResolvedValue(new Response(PDF, { status: 200 }));
    await convertDocumentToPdf(Buffer.from('x'), type);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(((init.body as FormData).get('files') as File).name).toBe(`documento.${type}`);
  });

  it('explains a document problem (e.g. password-protected) on a 4xx, without leaking Gotenberg details', async () => {
    fetchMock.mockResolvedValue(new Response('LibreOffice failed: password required at /tmp/xyz', { status: 400 }));
    const error = (await convertDocumentToPdf(Buffer.from('x'), 'docx').catch((e: unknown) => e)) as Error;
    expect(error.message).toMatch(/protegido por senha/);
    expect(error.message).not.toMatch(/LibreOffice|tmp/);
  });

  it('sends landscape only when asked, and never the option that would include hidden sheets', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(new Response(PDF, { status: 200 })));
    await convertDocumentToPdf(Buffer.from('x'), 'xlsx', { landscape: true });
    await convertDocumentToPdf(Buffer.from('x'), 'xlsx');
    const [first, second] = fetchMock.mock.calls.map(([, init]) => (init as RequestInit).body as FormData);
    expect(first.get('landscape')).toBe('true');
    expect(second.get('landscape')).toBeNull();
    // `singlePageSheets` poria as abas ocultas no PDF (ADR-086).
    expect(first.get('singlePageSheets')).toBeNull();
  });

  it('explains a damaged file when LibreOffice could not open it (Gotenberg 500 with its marker)', async () => {
    fetchMock.mockResolvedValue(
      new Response("LibreOffice failed to convert the document 'documento.xlsx'. This is usually a resource issue", { status: 500 }),
    );
    const error = (await convertDocumentToPdf(Buffer.from('x'), 'xlsx').catch((e: unknown) => e)) as Error;
    expect(error.message).toMatch(/pode estar danificado/);
    expect(error.message).not.toMatch(/LibreOffice|documento\.xlsx/);
  });

  it.each([401, 403, 500, 503])('reports the service as unavailable on %i (our side, not the file)', async (status) => {
    fetchMock.mockResolvedValue(new Response('x', { status }));
    await expect(convertDocumentToPdf(Buffer.from('x'), 'docx')).rejects.toThrow(CONVERTER_UNAVAILABLE_MESSAGE);
  });

  it('reports unavailable when the service cannot be reached (network error/timeout)', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    await expect(convertDocumentToPdf(Buffer.from('x'), 'docx')).rejects.toThrow(CONVERTER_UNAVAILABLE_MESSAGE);
  });

  it('rejects a 200 response that is not a PDF', async () => {
    fetchMock.mockResolvedValue(new Response('<html>oops</html>', { status: 200 }));
    await expect(convertDocumentToPdf(Buffer.from('x'), 'docx')).rejects.toThrow(/Não foi possível converter/);
  });

  it('rejects an oversized response declared by content-length', async () => {
    fetchMock.mockResolvedValue(new Response(PDF, { status: 200, headers: { 'content-length': String(60 * 1024 * 1024) } }));
    await expect(convertDocumentToPdf(Buffer.from('x'), 'docx')).rejects.toThrow(/Não foi possível converter/);
  });

  it('reports unavailable without calling anything when not configured', async () => {
    vi.stubEnv('GOTENBERG_PASSWORD', '');
    await expect(convertDocumentToPdf(Buffer.from('x'), 'docx')).rejects.toThrow(CONVERTER_UNAVAILABLE_MESSAGE);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
