import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import {
  enqueueConvertVideo,
  getConvertVideoJobStatus,
  getConvertVideoResult,
  type VideoQuality,
  type VideoTargetFormat,
} from '../../services/video';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadBlob } from '../../utils/downloadBlob';
import './ConvertVideoForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string; format: VideoTargetFormat }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Converter vídeo',
    format: 'Formato de destino',
    submit: 'Converter',
    submitting: 'Convertendo…',
    download: 'Baixar',
    fileName: 'convertido',
    quality: 'Qualidade',
    low: 'Menor tamanho',
    medium: 'Equilibrado',
    high: 'Melhor qualidade',
    hint: 'Vídeos maiores podem levar vários minutos — a conversão recodifica o vídeo inteiro, não é uma cópia rápida.',
    unknown: 'Erro desconhecido',
    file: 'Arquivo de vídeo',
  },
  en: {
    heading: 'Convert video',
    format: 'Output format',
    submit: 'Convert',
    submitting: 'Converting…',
    download: 'Download',
    fileName: 'converted',
    quality: 'Quality',
    low: 'Smallest size',
    medium: 'Balanced',
    high: 'Best quality',
    hint: 'Larger videos can take several minutes: the whole video is re-encoded, not just copied.',
    unknown: 'Unknown error',
    file: 'Video file',
  },
};

export function ConvertVideoForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<VideoTargetFormat>('mp4');
  const [quality, setQuality] = useState<VideoQuality>('medium');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);
  // Formato do pedido em andamento: o campo pode mudar antes de terminar.
  const [requestedFormat, setRequestedFormat] = useState<VideoTargetFormat>(format);

  // Fila assíncrona (BullMQ, ADR-020) — a mais lenta das 6 (transcodificação
  // de vídeo, timeout de 300s no backend).
  useJobStatusPolling(
    jobId,
    getConvertVideoJobStatus,
    async () => {
      try {
        const blob = await getConvertVideoResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob), format: requestedFormat });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'uploading' });
    setJobId(null);
    setRequestedFormat(format);

    try {
      const { jobId: newJobId } = await enqueueConvertVideo(file, format, quality);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="convert-video-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="convert-video-file"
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
        <label htmlFor="convert-video-format" className="sr-only">
          {t.format}
        </label>
        <select id="convert-video-format" value={format} onChange={(event) => setFormat(event.target.value as VideoTargetFormat)}>
          <option value="mp4">MP4</option>
          <option value="webm">WebM</option>
        </select>
        <label htmlFor="convert-video-quality" className="sr-only">
          {t.quality}
        </label>
        <select id="convert-video-quality" value={quality} onChange={(event) => setQuality(event.target.value as VideoQuality)}>
          <option value="low">{t.low}</option>
          <option value="medium">{t.medium}</option>
          <option value="high">{t.high}</option>
        </select>
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">
        {t.hint}
      </p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <video controls src={state.previewUrl} />
          <button type="button" onClick={() => downloadBlob(state.blob, `${t.fileName}.${state.format}`)}>
            {t.download} .{state.format}
          </button>
        </div>
      )}
    </section>
  );
}
