import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { enqueuePdfCompress, getPdfCompressJobStatus, getPdfCompressResult, type PdfCompressionQuality } from '../../services/pdf';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfCompressForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; originalSize: number }
  | { phase: 'error'; message: string };

function formatSize(bytes: number): string {
  return `${(bytes / 1024).toFixed(0)} KB`;
}

export function PdfCompressForm() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<PdfCompressionQuality>('ebook');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  // Fila assíncrona (BullMQ, ADR-020). originalSize vem do próprio `file`
  // (fechado no callback via closure), não do resultado do job.
  useJobStatusPolling(
    jobId,
    getPdfCompressJobStatus,
    async () => {
      try {
        const blob = await getPdfCompressResult(jobId!);
        setState({ phase: 'success', blob, originalSize: file!.size });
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

    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueuePdfCompress(file, quality);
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
    <section className="pdf-compress-form">
      <h3>Comprimir PDF</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-compress-file"
          srLabel="Arquivo PDF"
          accept="application/pdf"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-compress-quality" className="sr-only">
          Qualidade da compressão
        </label>
        <select
          id="pdf-compress-quality"
          value={quality}
          onChange={(event) => setQuality(event.target.value as PdfCompressionQuality)}
        >
          <option value="screen">Menor tamanho</option>
          <option value="ebook">Equilibrado</option>
          <option value="printer">Melhor qualidade</option>
        </select>
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? 'Comprimindo…' : 'Comprimir'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <p>
            {formatSize(state.originalSize)} → {formatSize(state.blob.size)}{' '}
            ({Math.round((1 - state.blob.size / state.originalSize) * 100)}% menor)
          </p>
          <button type="button" onClick={() => downloadBlob(state.blob, 'comprimido.pdf')}>
            Baixar PDF comprimido
          </button>
        </div>
      )}
    </section>
  );
}
