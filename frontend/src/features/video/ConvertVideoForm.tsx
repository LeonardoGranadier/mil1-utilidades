import { useState } from 'react';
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

export function ConvertVideoForm() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<VideoTargetFormat>('mp4');
  const [quality, setQuality] = useState<VideoQuality>('medium');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  // Fila assíncrona (BullMQ, ADR-020) — a mais lenta das 6 (transcodificação
  // de vídeo, timeout de 300s no backend).
  useJobStatusPolling(
    jobId,
    getConvertVideoJobStatus,
    async () => {
      try {
        const blob = await getConvertVideoResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob), format });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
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

    try {
      const { jobId: newJobId } = await enqueueConvertVideo(file, format, quality);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="convert-video-form">
      <h3>Converter vídeo</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="convert-video-file"
          srLabel="Arquivo de vídeo"
          accept="video/mp4,video/webm"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="convert-video-format" className="sr-only">
          Formato de destino
        </label>
        <select id="convert-video-format" value={format} onChange={(event) => setFormat(event.target.value as VideoTargetFormat)}>
          <option value="mp4">MP4</option>
          <option value="webm">WebM</option>
        </select>
        <label htmlFor="convert-video-quality" className="sr-only">
          Qualidade
        </label>
        <select id="convert-video-quality" value={quality} onChange={(event) => setQuality(event.target.value as VideoQuality)}>
          <option value="low">Menor tamanho</option>
          <option value="medium">Equilibrado</option>
          <option value="high">Melhor qualidade</option>
        </select>
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Convertendo…' : 'Converter'}
        </button>
      </form>

      <p className="hint">
        Vídeos maiores podem levar vários minutos — a conversão recodifica o vídeo inteiro, não é uma cópia rápida.
      </p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <video controls src={state.previewUrl} />
          <button type="button" onClick={() => downloadBlob(state.blob, `convertido.${state.format}`)}>
            Baixar .{state.format}
          </button>
        </div>
      )}
    </section>
  );
}
