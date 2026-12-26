import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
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

const TEXT = {
  pt: {
    heading: 'Extrair frame do vídeo',
    time: 'Momento (segundos)',
    submit: 'Extrair frame',
    submitting: 'Extraindo…',
    hint: 'Aceita também "HH:MM:SS", não só segundos.',
    alt: 'Frame extraído do vídeo',
    download: 'Baixar',
    fileName: 'frame.png',
    unknown: 'Erro desconhecido',
    file: 'Arquivo de vídeo',
  },
  en: {
    heading: 'Extract video frame',
    time: 'Time (seconds)',
    submit: 'Extract frame',
    submitting: 'Extracting…',
    hint: 'Also accepts "HH:MM:SS", not just seconds.',
    alt: 'Frame extracted from the video',
    download: 'Download',
    fileName: 'frame.png',
    unknown: 'Unknown error',
    file: 'Video file',
  },
};

export function ExtractFrameForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="extract-frame-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="extract-frame-file"
          srLabel={t.file}
          accept="video/mp4,video/webm"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            if (state.phase === 'success') URL.revokeObjectURL(state.previewUrl);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="extract-frame-timestamp">{t.time}</label>
        <input
          id="extract-frame-timestamp"
          type="text"
          inputMode="decimal"
          value={timestamp}
          onChange={(event) => setTimestamp(event.target.value)}
        />
        <button type="submit" disabled={!file || !timestamp.trim() || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">{t.hint}</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <img src={state.previewUrl} alt={t.alt} />
          <button type="button" onClick={() => downloadBlob(state.blob, t.fileName)}>
            {t.download}
          </button>
        </div>
      )}
    </section>
  );
}
