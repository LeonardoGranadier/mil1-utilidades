import { useCallback, useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { useLanguage } from '../../context/useLanguage';
import { useJobStatusPolling } from '../../hooks/useJobStatusPolling';
import { enqueueOfficeToPdf, getOfficeToPdfJobStatus, getOfficeToPdfResult, type OfficeToPdfKind } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import { pdfNameFor } from '../../utils/pdfNameFor';
import './OfficeToPdfForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'uploading' }
  | { phase: 'processing' }
  | { phase: 'success'; blob: Blob; filename: string }
  | { phase: 'error'; message: string };

// Bilíngue desde o início (ADR-085/086), padrão co-locado dos ADR-068/069.
// Mensagens de erro vindas do servidor continuam em PT (ADR-069).
const COMMON = {
  pt: {
    submit: 'Converter para PDF',
    uploading: 'Enviando…',
    processing: 'Convertendo…',
    done: 'Pronto! PDF gerado.',
    download: 'Baixar PDF',
    unknownError: 'Erro desconhecido',
  },
  en: {
    submit: 'Convert to PDF',
    uploading: 'Uploading…',
    processing: 'Converting…',
    done: 'Done! PDF created.',
    download: 'Download PDF',
    unknownError: 'Unknown error',
  },
};

const KIND = {
  word: {
    id: 'word-to-pdf-file',
    accept:
      '.docx,.doc,.odt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,application/vnd.oasis.opendocument.text',
    pt: {
      heading: 'Word → PDF',
      fileLabel: 'Documento do Word ou OpenDocument',
      hint: 'Aceita .docx, .doc e .odt de até 20 MB. O documento é apagado assim que a conversão termina.',
    },
    en: {
      heading: 'Word → PDF',
      fileLabel: 'Word or OpenDocument file',
      hint: 'Accepts .docx, .doc and .odt up to 20 MB. The document is deleted as soon as the conversion finishes.',
    },
  },
  spreadsheet: {
    id: 'spreadsheet-to-pdf-file',
    accept:
      '.xlsx,.xls,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,application/vnd.oasis.opendocument.spreadsheet',
    pt: {
      heading: 'Excel → PDF',
      fileLabel: 'Planilha do Excel ou OpenDocument',
      hint: 'Aceita .xlsx, .xls e .ods de até 20 MB. Abas ocultas ficam de fora. A planilha é apagada assim que a conversão termina.',
    },
    en: {
      heading: 'Excel → PDF',
      fileLabel: 'Excel or OpenDocument spreadsheet',
      hint: 'Accepts .xlsx, .xls and .ods up to 20 MB. Hidden sheets are left out. The spreadsheet is deleted as soon as the conversion finishes.',
    },
  },
  presentation: {
    id: 'presentation-to-pdf-file',
    accept:
      '.pptx,.ppt,.odp,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint,application/vnd.oasis.opendocument.presentation',
    pt: {
      heading: 'PowerPoint → PDF',
      fileLabel: 'Apresentação do PowerPoint ou OpenDocument',
      hint: 'Aceita .pptx, .ppt e .odp de até 20 MB. Um slide por página. A apresentação é apagada assim que a conversão termina.',
    },
    en: {
      heading: 'PowerPoint → PDF',
      fileLabel: 'PowerPoint or OpenDocument presentation',
      hint: 'Accepts .pptx, .ppt and .odp up to 20 MB. One slide per page. The presentation is deleted as soon as the conversion finishes.',
    },
  },
} satisfies Record<OfficeToPdfKind, unknown>;

const LANDSCAPE = {
  pt: 'Página deitada (cabem mais colunas)',
  en: 'Landscape page (fits more columns)',
};

/** Um formulário para as três ferramentas (ADR-086): o fluxo é idêntico, só
 * mudam textos, formatos aceitos e a opção de página deitada da planilha. */
function OfficeToPdfForm({ kind }: { kind: OfficeToPdfKind }) {
  const { language } = useLanguage();
  const t = { ...COMMON[language], ...KIND[kind][language] };
  const [file, setFile] = useState<File | null>(null);
  const [landscape, setLandscape] = useState(false);
  const [state, setState] = useState<FormState>({ phase: 'idle' });
  const [jobId, setJobId] = useState<string | null>(null);

  // Função estável: `fetchStatus` está nas dependências do polling, e uma
  // arrow nova a cada render reiniciaria a consulta.
  const fetchStatus = useCallback((id: string) => getOfficeToPdfJobStatus(kind, id), [kind]);

  useJobStatusPolling(
    jobId,
    fetchStatus,
    async () => {
      try {
        const blob = await getOfficeToPdfResult(kind, jobId!);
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
      const { jobId: newJobId } = await enqueueOfficeToPdf(kind, file, kind === 'spreadsheet' ? { landscape } : {});
      setJobId(newJobId);
      setState({ phase: 'processing' });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : t.unknownError });
    }
  }

  const isBusy = state.phase === 'uploading' || state.phase === 'processing';

  return (
    <section className="office-to-pdf-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id={KIND[kind].id}
          srLabel={t.fileLabel}
          accept={KIND[kind].accept}
          disabled={isBusy}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        {kind === 'spreadsheet' && (
          <label className="office-to-pdf-option">
            <input type="checkbox" checked={landscape} disabled={isBusy} onChange={(event) => setLandscape(event.target.checked)} />
            {LANDSCAPE[language]}
          </label>
        )}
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

export function WordToPdfForm() {
  return <OfficeToPdfForm kind="word" />;
}

export function SpreadsheetToPdfForm() {
  return <OfficeToPdfForm kind="spreadsheet" />;
}

export function PresentationToPdfForm() {
  return <OfficeToPdfForm kind="presentation" />;
}
