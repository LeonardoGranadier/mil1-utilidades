import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueWordToPdf, getWordToPdfJobStatus, getWordToPdfResult } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import { pdfNameFor } from '../../utils/pdfNameFor';
import './WordToPdfForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; filename: string }
  | { phase: 'error'; message: string };

// Bilíngue desde o início (ADR-085), padrão co-locado dos ADR-068/069.
// Mensagens de erro vindas do servidor continuam em PT (ADR-069).
const TEXT = {
  pt: {
    heading: 'Word → PDF',
    fileLabel: 'Documento do Word ou OpenDocument',
    submit: 'Converter para PDF',
    uploading: 'Enviando…',
    processing: 'Convertendo…',
    done: 'Pronto! PDF gerado.',
    download: 'Baixar PDF',
    unknownError: 'Erro desconhecido',
    hint: 'Aceita .docx, .doc e .odt de até 20 MB. O documento é apagado assim que a conversão termina.',
  },
  en: {
    heading: 'Word → PDF',
    fileLabel: 'Word or OpenDocument file',
    submit: 'Convert to PDF',
    uploading: 'Uploading…',
    processing: 'Converting…',
    done: 'Done! PDF created.',
    download: 'Download PDF',
    unknownError: 'Unknown error',
    hint: 'Accepts .docx, .doc and .odt up to 20 MB. The document is deleted as soon as the conversion finishes.',
  },
};

export function WordToPdfForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling(
    jobId,
    getWordToPdfJobStatus,
    async () => {
      try {
        const blob = await getWordToPdfResult(jobId!);
        setState({ phase: 'success', blob, filename: pdfNameFor(file!.name) });
      } catch (error) {
        setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
      }
    },
    (message) => setState({ phase: 'error', message }),
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;

    setState({ phase: 'uploading' });
    setJobId(null);
    try {
      const { jobId: newJobId } = await enqueueWordToPdf(file);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="word-to-pdf-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="word-to-pdf-file"
          srLabel={t.fileLabel}
          accept=".docx,.doc,.odt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,application/vnd.oasis.opendocument.text"
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <button type="submit" disabled={!file || isBusy}>
          {state.phase === 'uploading' ? t.uploading : state.phase === 'processing' ? t.processing : t.submit}
        </button>
      </form>

      {state.phase === 'error' && (
        <p className="error" role="alert">
          {state.message}
        </p>
      )}

      {state.phase === 'success' && (
        <div className="result" aria-live="polite">
          <p>{t.done}</p>
          <button type="button" onClick={() => downloadBlob(state.blob, state.filename)}>
            {t.download}
          </button>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
