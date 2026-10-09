import { Readable } from 'node:stream';
import { BadRequestException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { MediaDownloadService } from './media-download.service.js';

const JOB_ID = '564ca6f1-2a65-448e-bafa-92e740fdf787';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('MediaDownloadService', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let service: MediaDownloadService;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('MEDIA_API_URL', 'http://media-api.test:8000/api/v1/');
    vi.stubEnv('MEDIA_API_KEY', 'secret-key');
    service = new MediaDownloadService();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('enqueues a download, sending the key server-side and mapping field names', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: JOB_ID, status: 'queued' }, 202));

    const result = await service.enqueue({ url: 'https://archive.org/details/x', mediaType: 'audio' });

    expect(result).toEqual({ jobId: JOB_ID });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://media-api.test:8000/api/v1/media/download');
    expect((init.headers as Record<string, string>)['X-API-Key']).toBe('secret-key');
    expect(JSON.parse(init.body as string)).toEqual({ url: 'https://archive.org/details/x', media_type: 'audio', quality: 'best' });
  });

  it('forwards the quality when chosen', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: JOB_ID }, 202));

    await service.enqueue({ url: 'https://archive.org/details/x', mediaType: 'video', quality: '300' });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((JSON.parse(init.body as string) as { quality: string }).quality).toBe('300');
  });

  it('returns the video info with only safe, typed fields', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        id: 'BigBuckBunny_124',
        title: 'Big Buck Bunny',
        uploader: 'jake@archive.org',
        duration: 596.46,
        thumbnail: 'https://archive.org/download/BigBuckBunny_124/thumb.jpg',
        webpage_url: 'https://archive.org/details/BigBuckBunny_124',
        available_heights: [720, 300, 360, 360, 2160, 'x'],
        has_video: true,
      }),
    );

    const info = await service.getInfo('https://archive.org/details/BigBuckBunny_124');

    expect(info).toEqual({
      title: 'Big Buck Bunny',
      uploader: 'jake@archive.org',
      duration: 596.46,
      thumbnail: 'https://archive.org/download/BigBuckBunny_124/thumb.jpg',
      availableHeights: [300, 360, 720],
      hasVideo: true,
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://media-api.test:8000/api/v1/media/info');
    expect(JSON.parse(init.body as string)).toEqual({ url: 'https://archive.org/details/BigBuckBunny_124' });
  });

  it('keeps an HTTPS thumbnail from any site and passes hasVideo for direct links', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ title: 'a.mp4', thumbnail: 'https://cdn.example.com/t.jpg', available_heights: [], has_video: true }),
    );

    await expect(service.getInfo('https://videos.example.com/a.mp4')).resolves.toMatchObject({
      thumbnail: 'https://cdn.example.com/t.jpg',
      availableHeights: [],
      hasVideo: true,
    });
  });

  it.each(['http://cdn.example.com/t.jpg', 'javascript:alert(1)', 'https://cdn.example.com/a"onerror="x.jpg', 42])(
    'drops a thumbnail that is not a plain HTTPS URL (%s)',
    async (thumbnail) => {
      fetchMock.mockResolvedValue(jsonResponse({ title: 'x', thumbnail, available_heights: [] }));

      await expect(service.getInfo('https://archive.org/details/x')).resolves.toMatchObject({ thumbnail: null });
    },
  );

  it('passes the user-facing 400 message from media-api through (e.g. unsupported site)', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: 'Site não suportado. Sites aceitos: archive.org, wikimedia.org.' }, 400));

    const promise = service.enqueue({ url: 'https://www.youtube.com/watch?v=x', mediaType: 'video' });

    await expect(promise).rejects.toThrow(BadRequestException);
    await expect(promise).rejects.toThrow('Site não suportado. Sites aceitos: archive.org, wikimedia.org.');
  });

  it.each([401, 403, 422, 500, 502])('hides a %s from media-api behind a generic 503', async (status) => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: 'Chave de API ausente ou inválida.' }, status));

    const promise = service.enqueue({ url: 'https://archive.org/details/x', mediaType: 'video' });

    await expect(promise).rejects.toThrow(ServiceUnavailableException);
    await expect(promise).rejects.not.toThrow(/Chave/);
  });

  it('returns 503 (not a crash) when media-api is unreachable', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));

    await expect(service.getInfo('https://videos.example.com/x')).rejects.toThrow(ServiceUnavailableException);
  });

  it('returns 503 without calling anything when the env vars are missing', async () => {
    vi.stubEnv('MEDIA_API_KEY', '');

    await expect(service.getInfo('https://videos.example.com/x')).rejects.toThrow(ServiceUnavailableException);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['queued', 'queued'],
    ['starting', 'processing'],
    ['downloading', 'processing'],
    ['processing', 'processing'],
    ['completed', 'completed'],
  ])('maps upstream status %s to %s, with progress', async (upstream, expected) => {
    fetchMock.mockResolvedValue(jsonResponse({ id: JOB_ID, status: upstream, progress: 42.5 }));

    await expect(service.getStatus(JOB_ID)).resolves.toEqual({ status: expected, progress: 42.5 });
  });

  it('maps an upstream error to failed with its (already safe) message', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ id: JOB_ID, status: 'error', progress: 10 }))
      .mockResolvedValueOnce(jsonResponse({ id: JOB_ID, status: 'error', error: 'Vídeo longo demais. Limite: 30 minutos.' }));

    await expect(service.getStatus(JOB_ID)).resolves.toEqual({ status: 'failed', message: 'Vídeo longo demais. Limite: 30 minutos.' });
    expect((fetchMock.mock.calls[1] as [string])[0]).toBe(`http://media-api.test:8000/api/v1/downloads/${JOB_ID}`);
  });

  it('returns 404 for an unknown job', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: 'Download não encontrado.' }, 404));

    await expect(service.getStatus(JOB_ID)).rejects.toThrow(NotFoundException);
  });

  it('streams the result file with the upstream type, size and filename', async () => {
    fetchMock.mockResolvedValue(
      new Response('ID3fake-mp3', {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Content-Length': '11',
          'Content-Disposition': "attachment; filename*=utf-8''Big%20Buck%20Bunny.mp3",
        },
      }),
    );

    const file = await service.streamResult(JOB_ID);
    const headers = file.getHeaders();

    expect(headers.type).toBe('audio/mpeg');
    expect(headers.length).toBe(11);
    expect(headers.disposition).toBe("attachment; filename*=utf-8''Big%20Buck%20Bunny.mp3");
    const chunks: Buffer[] = [];
    for await (const chunk of file.getStream() as Readable) {
      chunks.push(Buffer.from(chunk as Uint8Array));
    }
    expect(Buffer.concat(chunks).toString()).toBe('ID3fake-mp3');
  });

  it('accepts the plain ASCII filename form too', async () => {
    fetchMock.mockResolvedValue(new Response('x', { headers: { 'Content-Disposition': 'attachment; filename="video.mp4"' } }));

    const file = await service.streamResult(JOB_ID);

    expect(file.getHeaders().disposition).toBe('attachment; filename="video.mp4"');
  });

  it('replaces an unexpected Content-Disposition with a fixed name', async () => {
    fetchMock.mockResolvedValue(new Response('x', { headers: { 'Content-Disposition': 'inline; filename="../../evil.html"' } }));

    const file = await service.streamResult(JOB_ID);

    expect(file.getHeaders().disposition).toBe('attachment; filename="download"');
  });

  it('returns 404 when the result is not ready or already expired', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ detail: 'Arquivo não disponível.' }, 404));

    await expect(service.streamResult(JOB_ID)).rejects.toThrow(NotFoundException);
  });
});
