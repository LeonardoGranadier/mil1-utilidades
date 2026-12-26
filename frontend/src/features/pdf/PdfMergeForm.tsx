import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { mergePdfs } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfMergeForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Juntar PDFs',
    files: 'Arquivos PDF (pelo menos 2)',
    selected: (count: number) => `${count} arquivo(s) selecionado(s)`,
    submit: 'Juntar PDFs',
    submitting: 'Juntando…',
    atLeastTwo: 'Selecione pelo menos 2 arquivos.',
    download: 'Baixar PDF mesclado',
    fileName: 'mesclado.pdf',
    unknown: 'Erro desconhecido',
  },
  en: {
    heading: 'Merge PDFs',
    files: 'PDF files (at least 2)',
    selected: (count: number) => `${count} file(s) selected`,
    submit: 'Merge PDFs',
    submitting: 'Merging…',
    atLeastTwo: 'Select at least 2 files.',
    download: 'Download merged PDF',
    fileName: 'merged.pdf',
    unknown: 'Unknown error',
  },
};

export function PdfMergeForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [files, setFiles] = useState<File[]>([]);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  function handleFilesChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFiles(Array.from(event.target.files ?? []));
    setState({ phase: 'idle' });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (files.length < 2) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await mergePdfs(files);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  return (
    <section className="pdf-merge-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-merge-files"
          srLabel={t.files}
          accept="application/pdf"
          multiple
          disabled={state.phase === 'loading'}
          selectedLabel={files.length > 0 ? t.selected(files.length) : undefined}
          onChange={handleFilesChange}
        />
        <button type="submit" disabled={files.length < 2 || state.phase === 'loading'}>
          {state.phase === 'loading' ? t.submitting : t.submit}
        </button>
      </form>

      {files.length > 0 && (
        <ol className="file-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`}>{file.name}</li>
          ))}
        </ol>
      )}

      {files.length === 1 && <p className="hint">{t.atLeastTwo}</p>}

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, t.fileName)}>
            {t.download}
          </button>
        </div>
      )}
    </section>
  );
}
