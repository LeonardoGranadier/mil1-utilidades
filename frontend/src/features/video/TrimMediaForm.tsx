import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueTrim, getTrimJobStatus, getTrimResult } from '../../services/video';
import { downloadBlob } from '../../utils/downloadBlob';
import './TrimMediaForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function TrimMediaForm() {
  const [file, setFile] = useState<File | null>(null);
  const [start, setStart] = useState('0');
  const [end, setEnd] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling(
    jobId,
    getTrimJobStatus,
    async () => {
      try {
        const blob = await getTrimResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !end.trim()) return;

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueTrim(file, start.trim() || '0', end.trim());
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';
  const isVideo = state.phase === 'success' && state.blob.type.startsWith('video/');

  return (
    <section className="trim-media-form">
      <h3>Cortar áudio/vídeo</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="trim-media-file"
          srLabel="Arquivo de áudio ou vídeo"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac,video/mp4,video/webm"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />

        <div className="trim-times">
          <div>
            <label htmlFor="trim-start">Início (segundos)</label>
            <input id="trim-start" type="text" inputMode="decimal" value={start} onChange={(event) => setStart(event.target.value)} />
          </div>
          <div>
            <label htmlFor="trim-end">Fim (segundos)</label>
            <input
              id="trim-end"
              type="text"
              inputMode="decimal"
              required
              placeholder="ex.: 10"
              value={end}
              onChange={(event) => setEnd(event.target.value)}
            />
          </div>
        </div>

        <button type="submit" disabled={!file || !end.trim() || isBusy}>
          {isBusy ? 'Cortando…' : 'Cortar'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          {isVideo ? <video controls src={state.previewUrl} /> : <audio controls src={state.previewUrl} />}
          <button type="button" onClick={() => downloadBlob(state.blob, `cortado.${isVideo ? 'mp4' : 'mp3'}`)}>
            Baixar
          </button>
        </div>
      )}

      <p className="hint">Aceita também "HH:MM:SS" no início/fim, não só segundos.</p>
    </section>
  );
}
