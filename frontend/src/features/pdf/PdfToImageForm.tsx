import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { enqueuePdfToImage, getPdfToImageJobStatus, getPdfToImageResult } from '../../services/pdf';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfToImageForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string }
  | { phase: 'error'; message: string };

export function PdfToImageForm() {
  const [file, setFile] = useState<File | null>(null);
  const [page, setPage] = useState('1');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  // Fila assíncrona (BullMQ, ADR-020).
  useJobStatusPolling(
    jobId,
    getPdfToImageJobStatus,
    async () => {
      try {
        const blob = await getPdfToImageResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob) });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : 'Erro desconhecido' });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !page.trim()) {
      return;
    }

    if (state.phase === 'success') {
      URL.revokeObjectURL(state.previewUrl);
    }
    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueuePdfToImage(file, page.trim());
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
    <section className="pdf-to-image-form">
      <h3>PDF para imagem</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-to-image-file"
          srLabel="Arquivo PDF"
          accept="application/pdf"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-to-image-page" className="sr-only">
          Número da página
        </label>
        <input
          id="pdf-to-image-page"
          type="text"
          placeholder="página"
          value={page}
          onChange={(event) => setPage(event.target.value)}
        />
        <button type="submit" disabled={!file || !page.trim() || isBusy}>
          {isBusy ? 'Convertendo…' : 'Converter'}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <img src={state.previewUrl} alt={`Página ${page} convertida`} />
          <button type="button" onClick={() => downloadBlob(state.blob, `pagina-${page}.png`)}>
            Baixar PNG
          </button>
        </div>
      )}
    </section>
  );
}
