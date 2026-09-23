import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WhisperTranscriptionService } from './whisper-transcription.service.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
// WAV real com fala (recorte de um sample do pacote sounds do Debian), 16kHz mono.
const SPEECH_SAMPLE = readFileSync(path.resolve(currentDir, '../../../test/fixtures/speech-sample.wav'));

describe('WhisperTranscriptionService', () => {
  const service = new WhisperTranscriptionService();

  it('transcribes real speech audio to text', async () => {
    const text = await service.transcribe(SPEECH_SAMPLE, 'en');

    expect(text.toLowerCase()).toContain('wikipedia');
  }, 60_000);

  it('throws a safe error (no raw whisper-cli stderr) for a corrupted audio file', async () => {
    // Assinatura RIFF/WAVE válida, conteúdo garbage — whisper-cli sai com
    // código 0 mesmo assim (ADR-012), então a saída vazia é o único sinal.
    const corrupted = Buffer.concat([Buffer.from('RIFF', 'ascii'), Buffer.alloc(4), Buffer.from('WAVE', 'ascii'), Buffer.alloc(100, 1)]);

    await expect(service.transcribe(corrupted, 'en')).rejects.toThrow(
      'Não foi possível transcrever este áudio. Verifique se o arquivo não está corrompido.',
    );
  }, 60_000);

  it('generates a real .srt subtitle (with timestamps) from real speech audio', async () => {
    const srt = await service.transcribeToSrt(SPEECH_SAMPLE, 'en');

    expect(srt).toMatch(/^1\n\d{2}:\d{2}:\d{2},\d{3} --> \d{2}:\d{2}:\d{2},\d{3}/);
    expect(srt.toLowerCase()).toContain('wikipedia');
  }, 60_000);

  it('throws a safe error (no raw whisper-cli stderr) generating a subtitle for a corrupted audio file', async () => {
    const corrupted = Buffer.concat([Buffer.from('RIFF', 'ascii'), Buffer.alloc(4), Buffer.from('WAVE', 'ascii'), Buffer.alloc(100, 1)]);

    await expect(service.transcribeToSrt(corrupted, 'en')).rejects.toThrow(
      'Não foi possível gerar a legenda deste áudio. Verifique se o arquivo não está corrompido.',
    );
  }, 60_000);
});
