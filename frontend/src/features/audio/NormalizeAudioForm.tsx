import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueNormalize, getNormalizeJobStatus, getNormalizeResult } from '../../services/audio';
import { downloadBlob } from '../../utils/downloadBlob';
import './NormalizeAudioForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function NormalizeAudioForm() {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling(
    jobId,
    getNormalizeJobStatus,
    async () => {
      try {
        const blob = await getNormalizeResult(jobId!);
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
      const { jobId: newJobId } = await enqueueNormalize(file);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="normalize-audio-form">
      <h3>Normalizar volume do áudio</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="normalize-audio-file"
          srLabel="Arquivo de áudio"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Normalizando…' : 'Normalizar'}
        </button>
      </form>

      <p className="hint">Ajusta o volume para um nível padrão, corrigindo áudios muito baixos ou muito altos.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <audio controls src={state.previewUrl} />
          <button type="button" onClick={() => downloadBlob(state.blob, 'normalizado.mp3')}>
            Baixar
          </button>
        </div>
      )}
    </section>
  );
}
