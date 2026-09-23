import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueMerge, getMergeJobStatus, getMergeResult } from '../../services/video';
import { downloadBlob } from '../../utils/downloadBlob';
import './MergeMediaForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function MergeMediaForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling(
    jobId,
    getMergeJobStatus,
    async () => {
      try {
        const blob = await getMergeResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  function handleFilesChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFiles(Array.from(event.target.files ?? []));
    setState({ phase: 'idle' });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (files.length < 2) return;

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueueMerge(files);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';
  const isVideo = state.phase === 'success' && state.blob.type.startsWith('video/');

  return (
    <section className="merge-media-form">
      <h3>Juntar áudios/vídeos</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="merge-media-files"
          srLabel="Arquivos de áudio ou vídeo (pelo menos 2, todos do mesmo tipo)"
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac,video/mp4,video/webm"
          multiple
          disabled={isBusy}
          selectedLabel={files.length > 0 ? `${files.length} arquivo(s) selecionado(s)` : undefined}
          onChange={handleFilesChange}
        />
        <button type="submit" disabled={files.length < 2 || isBusy}>
          {isBusy ? 'Juntando…' : 'Juntar'}
        </button>
      </form>

      {files.length > 0 && (
        <ol className="file-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`}>{file.name}</li>
          ))}
        </ol>
      )}

      {files.length === 1 && <p className="hint">Selecione pelo menos 2 arquivos, todos do mesmo tipo (só áudios, ou só vídeos).</p>}

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          {isVideo ? <video controls src={state.previewUrl} /> : <audio controls src={state.previewUrl} />}
          <button type="button" onClick={() => downloadBlob(state.blob, `unido.${isVideo ? 'mp4' : 'mp3'}`)}>
            Baixar
          </button>
        </div>
      )}
    </section>
  );
}
