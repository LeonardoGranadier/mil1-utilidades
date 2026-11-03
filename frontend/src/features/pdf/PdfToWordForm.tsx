import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueuePdfToWord, getPdfToWordJobStatus, getPdfToWordResult, type PdfToWordJobStatus } from '../../services/pdf';
import { docxNameFor } from '../../utils/docxNameFor';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfToWordForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; filename: string; note?: string }
  | { phase: 'error'; message: string };

// O código do conversor é público por exigência da AGPL-3.0 do PyMuPDF
// (ADR-093): quem usa a ferramenta tem direito a ele.
const PDF_TO_WORD_SOURCE_URL = 'https://github.com/LeonardoGranadier/mil1-pdf-para-word';

// Bilíngue (padrão dos ADR-068/069). Mensagens do servidor, inclusive o
// aviso de OCR, continuam em PT.
const TEXT = {
  pt: {
    heading: 'PDF → Word',
    fileLabel: 'Arquivo PDF',
    submit: 'Converter para Word',
    uploading: 'Enviando…',
    processing: 'Convertendo… (PDF escaneado pode levar até alguns minutos)',
    done: 'Pronto! Documento do Word gerado.',
    download: 'Baixar .docx',
    unknownError: 'Erro desconhecido',
    hint: 'PDF de até 20 MB e 50 páginas (escaneado: até 20 páginas). O layout é aproximado: confira o documento antes de usar. O PDF é apagado assim que a conversão termina.',
    source: 'Código-fonte do conversor',
  },
  en: {
    heading: 'PDF → Word',
    fileLabel: 'PDF file',
    submit: 'Convert to Word',
    uploading: 'Uploading…',
    processing: 'Converting… (a scanned PDF can take a few minutes)',
    done: 'Done! Word document created.',
    download: 'Download .docx',
    unknownError: 'Unknown error',
    hint: 'PDF up to 20 MB and 50 pages (scanned: up to 20 pages). The layout is approximate: check the document before using it. The PDF is deleted as soon as the conversion finishes.',
    source: 'Converter source code',
  },
};

export function PdfToWordForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  useJobStatusPolling<PdfToWordJobStatus>(
    jobId,
    getPdfToWordJobStatus,
    async (status) => {
      try {
        const blob = await getPdfToWordResult(jobId!);
        setState({ phase: 'success', blob, filename: docxNameFor(file!.name), note: status.note });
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
      const { jobId: newJobId } = await enqueuePdfToWord(file);
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="pdf-to-word-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-to-word-file"
          srLabel={t.fileLabel}
          accept=".pdf,application/pdf"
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
          {state.note && <p className="pdf-to-word-note">{state.note}</p>}
          <button type="button" onClick={() => downloadBlob(state.blob, state.filename)}>
            {t.download}
          </button>
        </div>
      )}

      <p className="hint">
        {t.hint}{' '}
        <a href={PDF_TO_WORD_SOURCE_URL} target="_blank" rel="noreferrer">
          {t.source}
        </a>
        .
      </p>
    </section>
  );
}
