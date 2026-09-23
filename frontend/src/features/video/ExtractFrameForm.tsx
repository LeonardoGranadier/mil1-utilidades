import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueExtractFrame, getExtractFrameJobStatus, getExtractFrameResult } from '../../services/video';
import { downloadBlob } from '../../utils/downloadBlob';
import './ExtractFrameForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function ExtractFrameForm() {
  const [file, setFile] = useState<File | null>(null);
  const [timestamp, setTimestamp] = useState('0');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling(
    jobId,
    getExtractFrameJobStatus,
    async () => {
      try {
        const blob = await getExtractFrameResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !timestamp.trim()) return;

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueExtractFrame(file, timestamp.trim());
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="extract-frame-form">
      <h3>Extrair frame do vídeo</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="extract-frame-file"
          srLabel="Arquivo de vídeo"
          accept="video/mp4,video/webm"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="extract-frame-timestamp">Momento (segundos)</label>
        <input
          id="extract-frame-timestamp"
          type="text"
          inputMode="decimal"
          value={timestamp}
          onChange={(event) => setTimestamp(event.target.value)}
        />
        <button type="submit" disabled={!file || !timestamp.trim() || isBusy}>
          {isBusy ? 'Extraindo…' : 'Extrair frame'}
        </button>
      </form>

      <p className="hint">Aceita também "HH:MM:SS", não só segundos.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <img src={state.previewUrl} alt="Frame extraído do vídeo" />
          <button type="button" onClick={() => downloadBlob(state.blob, 'frame.png')}>
            Baixar
          </button>
        </div>
      )}
    </section>
  );
}
