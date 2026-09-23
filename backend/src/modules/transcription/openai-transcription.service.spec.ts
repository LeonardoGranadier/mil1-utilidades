import { InternalServerErrorException } from '@nestjs/common';
import { OpenAiTranscriptionService } from './openai-transcription.service.js';

const WAV_HEADER = Buffer.concat([Buffer.from('RIFF', 'ascii'), Buffer.alloc(4), Buffer.from('WAVE', 'ascii'), Buffer.alloc(20, 1)]);

function fakeFetchResponse(body: unknown, ok = true, status = 200): Response {
  return {
    ok,
    status,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(JSON.stringify(body)),
  } as Response;
}

describe('OpenAiTranscriptionService', () => {
  const originalApiKey = process.env.OPENAI_API_KEY;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    process.env.OPENAI_API_KEY = 'sk-test-key';
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    process.env.OPENAI_API_KEY = originalApiKey;
    vi.unstubAllGlobals();
  });

  it('sends the audio as multipart/form-data with the whisper-1 model and returns the text', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ text: 'texto transcrito' }));
    const service = new OpenAiTranscriptionService();

    const text = await service.transcribe(WAV_HEADER, 'pt');

    expect(text).toBe('texto transcrito');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.openai.com/v1/audio/transcriptions');
    expect(init.headers).toEqual({ Authorization: 'Bearer sk-test-key' });
    const body = init.body as FormData;
    expect(body.get('model')).toBe('whisper-1');
    expect(body.get('language')).toBe('pt');
    expect((body.get('file') as File).name).toBe('audio.wav');
  });

  it('omits the language field when "auto" or unset', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ text: 'ok' }));
    const service = new OpenAiTranscriptionService();

    await service.transcribe(WAV_HEADER, 'auto');

    const body = (fetchMock.mock.calls[0]![1] as RequestInit).body as FormData;
    expect(body.get('language')).toBeNull();
  });

  it('uses the real detected audio type for the uploaded filename (not always .wav)', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ text: 'ok' }));
    const service = new OpenAiTranscriptionService();
    const mp3Buffer = Buffer.concat([Buffer.from('ID3', 'ascii'), Buffer.alloc(20, 1)]);

    await service.transcribe(mp3Buffer);

    const body = (fetchMock.mock.calls[0]![1] as RequestInit).body as FormData;
    expect((body.get('file') as File).name).toBe('audio.mp3');
  });

  it('throws a safe error (no OpenAI error body leaked) when the API responds with a non-2xx status', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ error: { message: 'invalid_api_key: something sensitive' } }, false, 401));
    const service = new OpenAiTranscriptionService();

    await expect(service.transcribe(WAV_HEADER)).rejects.toThrow(
      'Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.',
    );
    await expect(service.transcribe(WAV_HEADER)).rejects.toBeInstanceOf(InternalServerErrorException);
  });

  it('throws a safe error when the API returns an empty transcription', async () => {
    fetchMock.mockResolvedValue(fakeFetchResponse({ text: '   ' }));
    const service = new OpenAiTranscriptionService();

    await expect(service.transcribe(WAV_HEADER)).rejects.toThrow(
      'Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.',
    );
  });

  it('throws a safe error without ever calling the API when OPENAI_API_KEY is missing', async () => {
    delete process.env.OPENAI_API_KEY;
    const service = new OpenAiTranscriptionService();

    await expect(service.transcribe(WAV_HEADER)).rejects.toThrow(
      'Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  describe('transcribeToSrt', () => {
    const SRT_BODY = '1\n00:00:00,000 --> 00:00:02,000\nOlá mundo\n';

    it('requests response_format=srt and returns the raw SRT text (not JSON)', async () => {
      fetchMock.mockResolvedValue({ ok: true, status: 200, text: () => Promise.resolve(SRT_BODY) } as Response);
      const service = new OpenAiTranscriptionService();

      const srt = await service.transcribeToSrt(WAV_HEADER, 'pt');

      expect(srt).toBe(SRT_BODY.trim());
      const body = (fetchMock.mock.calls[0]![1] as RequestInit).body as FormData;
      expect(body.get('response_format')).toBe('srt');
    });

    it('throws a safe error when the API returns an empty subtitle', async () => {
      fetchMock.mockResolvedValue({ ok: true, status: 200, text: () => Promise.resolve('   ') } as Response);
      const service = new OpenAiTranscriptionService();

      await expect(service.transcribeToSrt(WAV_HEADER)).rejects.toThrow(
        'Não foi possível gerar a legenda deste áudio. Verifique se o arquivo não está corrompido.',
      );
    });

    it('throws a safe error (no OpenAI error body leaked) on a non-2xx status', async () => {
      fetchMock.mockResolvedValue(fakeFetchResponse({ error: { message: 'invalid_api_key: something sensitive' } }, false, 401));
      const service = new OpenAiTranscriptionService();

      await expect(service.transcribeToSrt(WAV_HEADER)).rejects.toThrow(
        'Não foi possível gerar a legenda deste áudio. Verifique se o arquivo não está corrompido.',
      );
    });
  });
});
