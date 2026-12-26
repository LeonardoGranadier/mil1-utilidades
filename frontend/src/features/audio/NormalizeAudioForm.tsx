import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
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

const TEXT = {
  pt: {
    heading: 'Normalizar volume do áudio',
    submit: 'Normalizar',
    submitting: 'Normalizando…',
    hint: 'Ajusta o volume para um nível padrão, corrigindo áudios muito baixos ou muito altos.',
    download: 'Baixar',
    fileName: 'normalizado.mp3',
    unknown: 'Erro desconhecido',
    file: 'Arquivo de áudio',
  },
  en: {
    heading: 'Normalize audio volume',
    submit: 'Normalize',
    submitting: 'Normalizing…',
    hint: 'Adjusts the volume to a standard level, fixing audio that is too quiet or too loud.',
    download: 'Download',
    fileName: 'normalized.mp3',
    unknown: 'Unknown error',
    file: 'Audio file',
  },
};

export function NormalizeAudioForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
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
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="normalize-audio-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="normalize-audio-file"
          srLabel={t.file}
          accept="audio/mpeg,audio/wav,audio/ogg,audio/flac"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            if (state.phase === 'success') URL.revokeObjectURL(state.previewUrl);
            setState({ phase: 'idle' });
          }}
        />
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">{t.hint}</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <audio controls src={state.previewUrl} />
          <button type="button" onClick={() => downloadBlob(state.blob, t.fileName)}>
            {t.download}
          </button>
        </div>
      )}
    </section>
  );
}
