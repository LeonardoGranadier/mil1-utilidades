import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { enqueueExtractAudioFromVideo, getExtractAudioJobStatus, getExtractAudioResult } from '../../services/video';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadBlob } from '../../utils/downloadBlob';
import './ExtractAudioForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function ExtractAudioForm() {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  // Fila assíncrona (BullMQ, ADR-020).
  useJobStatusPolling(
    jobId,
    getExtractAudioJobStatus,
    async () => {
      try {
        const blob = await getExtractAudioResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueExtractAudioFromVideo(file);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="extract-audio-form">
      <h3>Extrair áudio do vídeo</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="extract-audio-file"
          srLabel="Arquivo de vídeo"
          accept="video/mp4,video/webm"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Extraindo…' : 'Extrair áudio'}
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
