import { useState } from 'react';
import { convertAudio, type AudioTargetFormat } from '../../services/audio';
import { downloadBlob } from '../../utils/downloadBlob';
import './ConvertAudioForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob; previewUrl: string; format: AudioTargetFormat }
  | { phase: 'error'; message: string };

export function ConvertAudioForm() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<AudioTargetFormat>('mp3');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'loading' });

    try {
      const blob = await convertAudio(file, format);
      setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob), format });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="convert-audio-form">
      <h2>Converter áudio</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="convert-audio-file" className="sr-only">
          Arquivo de áudio
        </label>
        <input
          id="convert-audio-file"
          type="file"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="convert-audio-format" className="sr-only">
          Formato de destino
        </label>
        <select id="convert-audio-format" value={format} onChange={(event) => setFormat(event.target.value as AudioTargetFormat)}>
          <option value="mp3">MP3</option>
          <option value="wav">WAV</option>
          <option value="ogg">OGG</option>
        </select>
        <button type="submit" disabled={!file || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Convertendo…' : 'Converter'}
        </button>
      </form>

      <p className="hint">Entrada: MP3, WAV, OGG ou FLAC.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <audio controls src={state.previewUrl} />
          <button type="button" onClick={() => downloadBlob(state.blob, `convertido.${state.format}`)}>
            Baixar .{state.format}
          </button>
        </div>
      )}
    </section>
  );
}
