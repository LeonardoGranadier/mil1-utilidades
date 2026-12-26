import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { enqueuePdfToImage, getPdfToImageJobStatus, getPdfToImageResult } from '../../services/pdf';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfToImageForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; previewUrl: string; page: string }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'PDF para imagem',
    page: 'Número da página',
    placeholder: 'página',
    submit: 'Converter',
    submitting: 'Convertendo…',
    alt: (page: string) => `Página ${page} convertida`,
    download: 'Baixar PNG',
    fileName: (page: string) => `pagina-${page}.png`,
    unknown: 'Erro desconhecido',
    file: 'Arquivo PDF',
  },
  en: {
    heading: 'PDF → Image',
    page: 'Page number',
    placeholder: 'page',
    submit: 'Convert',
    submitting: 'Converting…',
    alt: (page: string) => `Page ${page} converted`,
    download: 'Download PNG',
    fileName: (page: string) => `page-${page}.png`,
    unknown: 'Unknown error',
    file: 'PDF file',
  },
};

export function PdfToImageForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [page, setPage] = useState('1');
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);
  // Página do pedido em andamento: o campo pode mudar antes de baixar.
  const [requestedPage, setRequestedPage] = useState('1');

  // Fila assíncrona (BullMQ, ADR-020).
  useJobStatusPolling(
    jobId,
    getPdfToImageJobStatus,
    async () => {
      try {
        const blob = await getPdfToImageResult(jobId!);
        setState({ phase: 'success', blob, previewUrl: URL.createObjectURL(blob), page: requestedPage });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknown });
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
    setRequestedPage(page.trim());

    try {
      const { jobId: newJobId } = await enqueuePdfToImage(file, page.trim());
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
    <section className="pdf-to-image-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-to-image-file"
          srLabel={t.file}
          accept="application/pdf"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            if (state.phase === 'success') URL.revokeObjectURL(state.previewUrl);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="pdf-to-image-page" className="sr-only">
          {t.page}
        </label>
        <input
          id="pdf-to-image-page"
          type="text"
          placeholder={t.placeholder}
          value={page}
          onChange={(event) => setPage(event.target.value)}
        />
        <button type="submit" disabled={!file || !page.trim() || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <img src={state.previewUrl} alt={t.alt(state.page)} />
          <button type="button" onClick={() => downloadBlob(state.blob, t.fileName(state.page))}>
            {t.download}
          </button>
        </div>
      )}
    </section>
  );
}
