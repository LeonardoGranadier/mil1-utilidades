import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueSpeed, getSpeedJobStatus, getSpeedResult } from '../../services/video';
import { downloadBlob } from '../../utils/downloadBlob';
import './SpeedMediaForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function SpeedMediaForm() {
  const [file, setFile] = useState<File | null>(null);
  const [factor, setFactor] = useState('1.0');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling(
    jobId,
    getSpeedJobStatus,
    async () => {
      try {
        const blob = await getSpeedResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !factor.trim()) return;

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueSpeed(file, factor.trim());
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';
  const isVideo = state.phase === 'success' && state.blob.type.startsWith('video/');

  return (
    <section className="speed-media-form">
      <h3>Acelerar/desacelerar áudio ou vídeo</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="speed-media-file"
          srLabel="Arquivo de áudio ou vídeo"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac,video/mp4,video/webm"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="speed-media-factor">Fator de velocidade (0.5 a 2.0)</label>
        <input
          id="speed-media-factor"
          type="text"
          inputMode="decimal"
          value={factor}
          onChange={(event) => setFactor(event.target.value)}
        />
        <button type="submit" disabled={!file || !factor.trim() || isBusy}>
          {isBusy ? 'Processando…' : 'Aplicar'}
        </button>
      </form>

      <p className="hint">Menor que 1 desacelera, maior que 1 acelera (ex.: 0.5 = metade da velocidade, 2.0 = o dobro).</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          {isVideo ? <video controls src={state.previewUrl} /> : <audio controls src={state.previewUrl} />}
          <button type="button" onClick={() => downloadBlob(state.blob, `velocidade.${isVideo ? 'mp4' : 'mp3'}`)}>
            Baixar
          </button>
        </div>
      )}
    </section>
  );
}
