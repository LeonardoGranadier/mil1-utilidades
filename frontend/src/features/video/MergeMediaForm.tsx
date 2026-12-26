import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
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

const TEXT = {
  pt: {
    heading: 'Juntar áudios/vídeos',
    files: 'Arquivos de áudio ou vídeo (pelo menos 2, todos do mesmo tipo)',
    selected: (count: number) => `${count} arquivo(s) selecionado(s)`,
    submit: 'Juntar',
    submitting: 'Juntando…',
    atLeastTwo: 'Selecione pelo menos 2 arquivos, todos do mesmo tipo (só áudios, ou só vídeos).',
    download: 'Baixar',
    fileName: 'unido',
    unknown: 'Erro desconhecido',
  },
  en: {
    heading: 'Merge audio/video',
    files: 'Audio or video files (at least 2, all of the same type)',
    selected: (count: number) => `${count} file(s) selected`,
    submit: 'Merge',
    submitting: 'Merging…',
    atLeastTwo: 'Select at least 2 files, all of the same type (audio only, or video only).',
    download: 'Download',
    fileName: 'merged',
    unknown: 'Unknown error',
  },
};

export function MergeMediaForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  function handleFilesChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFiles(Array.from(event.target.files ?? []));
    if (state.phase === 'success') URL.revokeObjectURL(state.previewUrl);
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';
  const isVideo = state.phase === 'success' && state.blob.type.startsWith('video/');

  return (
    <section className="merge-media-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="merge-media-files"
          srLabel={t.files}
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac,video/mp4,video/webm"
          multiple
          disabled={isBusy}
          selectedLabel={files.length > 0 ? t.selected(files.length) : undefined}
          onChange={handleFilesChange}
        />
        <button type="submit" disabled={files.length < 2 || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {files.length > 0 && (
        <ol className="file-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`}>{file.name}</li>
          ))}
        </ol>
      )}

      {files.length === 1 && <p className="hint">{t.atLeastTwo}</p>}

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          {isVideo ? <video controls src={state.previewUrl} /> : <audio controls src={state.previewUrl} />}
          <button type="button" onClick={() => downloadBlob(state.blob, `${t.fileName}.${isVideo ? 'mp4' : 'mp3'}`)}>
            {t.download}
          </button>
        </div>
      )}
    </section>
  );
}
