import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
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

const TEXT = {
  pt: {
    heading: 'Acelerar/desacelerar áudio ou vídeo',
    factor: 'Fator de velocidade (0,5 a 2)',
    submit: 'Aplicar',
    submitting: 'Processando…',
    hint: 'Menor que 1 desacelera, maior que 1 acelera (ex.: 0,5 = metade da velocidade, 2 = o dobro).',
    download: 'Baixar',
    fileName: 'velocidade',
    unknown: 'Erro desconhecido',
    file: 'Arquivo de áudio ou vídeo',
  },
  en: {
    heading: 'Audio/video speed',
    factor: 'Speed factor (0.5 to 2)',
    submit: 'Apply',
    submitting: 'Processing…',
    hint: 'Below 1 slows down, above 1 speeds up (e.g. 0.5 = half speed, 2 = double).',
    download: 'Download',
    fileName: 'speed',
    unknown: 'Unknown error',
    file: 'Audio or video file',
  },
};

export function SpeedMediaForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [factor, setFactor] = useState('1');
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
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';
  const isVideo = state.phase === 'success' && state.blob.type.startsWith('video/');

  return (
    <section className="speed-media-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="speed-media-file"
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
        <label htmlFor="speed-media-factor">{t.factor}</label>
        <input
          id="speed-media-factor"
          type="text"
          inputMode="decimal"
          value={factor}
          onChange={(event) => setFactor(event.target.value)}
        />
        <button type="submit" disabled={!file || !factor.trim() || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">{t.hint}</p>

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
