import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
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

const TEXT = {
  pt: {
    heading: 'Comprimir PDF',
    quality: 'Qualidade da compressão',
    screen: 'Menor tamanho',
    ebook: 'Equilibrado',
    printer: 'Melhor qualidade',
    submit: 'Comprimir',
    submitting: 'Comprimindo…',
    smaller: (percent: number) => `${percent}% menor`,
    notSmaller: 'Este PDF já está bem compactado: a nova versão não ficou menor. Continue com o seu arquivo original.',
    download: 'Baixar PDF comprimido',
    fileName: 'comprimido.pdf',
    unknown: 'Erro desconhecido',
    file: 'Arquivo PDF',
  },
  en: {
    heading: 'Compress PDF',
    quality: 'Compression quality',
    screen: 'Smallest size',
    ebook: 'Balanced',
    printer: 'Best quality',
    submit: 'Compress',
    submitting: 'Compressing…',
    smaller: (percent: number) => `${percent}% smaller`,
    notSmaller: 'This PDF is already well compressed: the new version was not smaller. Keep using your original file.',
    download: 'Download compressed PDF',
    fileName: 'compressed.pdf',
    unknown: 'Unknown error',
    file: 'PDF file',
  },
};

export function PdfCompressForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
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

    setState({ phase: 'uploading' });
    setJobId(null);

    try {
      const { jobId: newJobId } = await enqueuePdfCompress(file, quality);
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
    <section className="pdf-compress-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-compress-file"
          srLabel={t.file}
          accept="application/pdf"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="pdf-compress-quality" className="sr-only">
          {t.quality}
        </label>
        <select
          id="pdf-compress-quality"
          value={quality}
          onChange={(event) => setQuality(event.target.value as PdfCompressionQuality)}
        >
          <option value="screen">{t.screen}</option>
          <option value="ebook">{t.ebook}</option>
          <option value="printer">{t.printer}</option>
        </select>
        <button type="submit" disabled={!file || isBusy}>
          {isBusy ? t.submitting : t.submit}
        </button>
      </form>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && state.blob.size >= state.originalSize && <p className="hint">{t.notSmaller}</p>}

      {state.phase === 'success' && state.blob.size < state.originalSize && (
        <div className="result">
          <p>
            {formatSize(state.originalSize)} → {formatSize(state.blob.size)}{' '}
            ({t.smaller(Math.round((1 - state.blob.size / state.originalSize) * 100))})
          </p>
          <button type="button" onClick={() => downloadBlob(state.blob, t.fileName)}>
            {t.download}
          </button>
        </div>
      )}
    </section>
  );
}
