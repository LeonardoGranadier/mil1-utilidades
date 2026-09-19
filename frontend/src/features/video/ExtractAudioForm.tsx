import { useState } from 'react';
import { extractAudioFromVideo } from '../../services/video';
import { downloadBlob } from '../../utils/downloadBlob';
import './ExtractAudioForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function ExtractAudioForm() {
  const [file, setFile] = useState<File | null>(null);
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
      const blob = await extractAudioFromVideo(file);
      setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="extract-audio-form">
      <h2>Extrair áudio do vídeo</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="extract-audio-file" className="sr-only">
          Arquivo de vídeo
        </label>
        <input
          id="extract-audio-file"
          type="file"
          accept="video/mp4,video/webm"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Extraindo…' : 'Extrair áudio'}
        </button>
      </form>

      <p className="hint">Apenas MP4 ou WebM. Vídeos podem levar mais tempo para processar.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <audio controls src={state.previewUrl} />
          <button type="button" onClick={() => downloadBlob(state.blob, 'audio.mp3')}>
            Baixar MP3
          </button>
        </div>
      )}
    </section>
  );
}
