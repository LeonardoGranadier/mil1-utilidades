import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueMute, getMuteJobStatus, getMuteResult } from '../../services/video';
import { downloadBlob } from '../../utils/downloadBlob';
import './MuteVideoForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function MuteVideoForm() {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling(
    jobId,
    getMuteJobStatus,
    async () => {
      try {
        const blob = await getMuteResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueMute(file);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="mute-video-form">
      <h3>Remover áudio do vídeo</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="mute-video-file"
          srLabel="Arquivo de vídeo"
          accept="video/mp4,video/webm"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Removendo…' : 'Remover áudio'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <video controls src={state.previewUrl} />
          <button type="button" onClick={() => downloadBlob(state.blob, 'mudo.mp4')}>
            Baixar
          </button>
        </div>
      )}
    </section>
  );
}
