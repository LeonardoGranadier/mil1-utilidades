import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueToGif, getToGifJobStatus, getToGifResult } from '../../services/video';
import { downloadBlob } from '../../utils/downloadBlob';
import './VideoToGifForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Vídeo para GIF',
    submit: 'Converter',
    submitting: 'Convertendo…',
    hint: 'Vídeos longos podem gerar um GIF grande — prefira trechos curtos.',
    alt: 'GIF gerado a partir do vídeo',
    download: 'Baixar',
    fileName: 'animacao.gif',
    unknown: 'Erro desconhecido',
    file: 'Arquivo de vídeo',
  },
  en: {
    heading: 'Video to GIF',
    submit: 'Convert',
    submitting: 'Converting…',
    hint: 'Long videos can produce a large GIF, so prefer short clips.',
    alt: 'GIF made from the video',
    download: 'Download',
    fileName: 'animation.gif',
    unknown: 'Unknown error',
    file: 'Video file',
  },
};

export function VideoToGifForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling(
    jobId,
    getToGifJobStatus,
    async () => {
      try {
        const blob = await getToGifResult(jobId!);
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
      const { jobId: newJobId } = await enqueueToGif(file);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="video-to-gif-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="video-to-gif-file"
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
        <button type="submit" disabled={!file || isBusy}>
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
