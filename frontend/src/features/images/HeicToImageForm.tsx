import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { enqueueHeicToImage, getHeicToImageJobStatus, getHeicToImageResult, type HeicTargetFormat } from '../../services/images';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadBlob } from '../../utils/downloadBlob';
import './HeicToImageForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function HeicToImageForm() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<HeicTargetFormat>('jpeg');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  // Fila assíncrona (BullMQ, ADR-020/ADR-027) — decodificar HEIC é pesado o
  // bastante (0,4-4s por imagem, medido) pra não ficar num endpoint síncrono.
  useJobStatusPolling(
    jobId,
    getHeicToImageJobStatus,
    async () => {
      try {
        const blob = await getHeicToImageResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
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
      const { jobId: newJobId } = await enqueueHeicToImage(file, format);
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
  const extension = format === 'jpeg' ? 'jpg' : 'png';

  return (
    <section className="heic-to-image-form">
      <h3>HEIC para JPEG/PNG</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="heic-to-image-file"
          srLabel="Imagem HEIC"
          accept="image/heic"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="heic-to-image-format" className="sr-only">
          Formato de saída
        </label>
        <select
          id="heic-to-image-format"
          value={format}
          onChange={(event) => setFormat(event.target.value as HeicTargetFormat)}
        >
          <option value="jpeg">Converter para JPEG</option>
          <option value="png">Converter para PNG</option>
        </select>
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Convertendo…' : 'Converter'}
        </button>
      </form>

      <p className="hint">Fotos tiradas em iPhones costumam vir no formato HEIC.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <img src={state.previewUrl} alt="Imagem convertida" />
          <button type="button" onClick={() => downloadBlob(state.blob, `convertido.${extension}`)}>
            Baixar {format === 'jpeg' ? 'JPEG' : 'PNG'}
          </button>
        </div>
      )}
    </section>
  );
}
