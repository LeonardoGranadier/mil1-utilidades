import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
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

const TEXT = {
  pt: {
    heading: 'Cortar áudio/vídeo',
    start: 'Início (segundos)',
    end: 'Fim (segundos)',
    placeholder: 'ex.: 10',
    submit: 'Cortar',
    submitting: 'Cortando…',
    hint: 'Aceita também "HH:MM:SS" no início/fim, não só segundos.',
    download: 'Baixar',
    fileName: 'cortado',
    unknown: 'Erro desconhecido',
    file: 'Arquivo de áudio ou vídeo',
  },
  en: {
    heading: 'Trim audio/video',
    start: 'Start (seconds)',
    end: 'End (seconds)',
    placeholder: 'e.g. 10',
    submit: 'Trim',
    submitting: 'Trimming…',
    hint: 'Start and end also accept "HH:MM:SS", not just seconds.',
    download: 'Download',
    fileName: 'trimmed',
    unknown: 'Unknown error',
    file: 'Audio or video file',
  },
};

export function TrimMediaForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';
  const isVideo = state.phase === 'success' && state.blob.type.startsWith('video/');

  return (
    <section className="trim-media-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="trim-media-file"
          srLabel={t.file}
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac,video/mp4,video/webm"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            if (state.phase === 'success') URL.revokeObjectURL(state.previewUrl);
            setState({ phase: 'idle' });
          }}
        />

        <div className="trim-times">
          <div>
            <label htmlFor="trim-start">{t.start}</label>
            <input id="trim-start" type="text" inputMode="decimal" value={start} onChange={(event) => setStart(event.target.value)} />
          </div>
          <div>
            <label htmlFor="trim-end">{t.end}</label>
            <input
              id="trim-end"
              type="text"
              inputMode="decimal"
              required
              placeholder={t.placeholder}
              value={end}
              onChange={(event) => setEnd(event.target.value)}
            />
          </div>
        </div>

        <button type="submit" disabled={!file || !end.trim() || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          {isVideo ? <video controls src={state.previewUrl} /> : <audio controls src={state.previewUrl} />}
          <button type="button" onClick={() => downloadBlob(state.blob, `${t.fileName}.${isVideo ? 'mp4' : 'mp3'}`)}>
            {t.download}
          </button>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
