import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { FileDropZone } from '../../components/FileDropZone';
import { selectPdfPages } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfSelectPagesForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

const TEXT = {
  pt: {
    heading: 'Selecionar páginas de um PDF',
    pages: 'Páginas a selecionar',
    placeholder: 'ex.: 1,3,5-7',
    submit: 'Gerar PDF',
    submitting: 'Gerando…',
    hint: 'Números separados por vírgula ou intervalos (1,3,5-7). A ordem digitada é a ordem final.',
    download: 'Baixar PDF',
    fileName: 'paginas-selecionadas.pdf',
    unknown: 'Erro desconhecido',
    file: 'Arquivo PDF',
  },
  en: {
    heading: 'Select pages',
    pages: 'Pages to select',
    placeholder: 'e.g. 1,3,5-7',
    submit: 'Create PDF',
    submitting: 'Creating…',
    hint: 'Numbers separated by commas, or ranges (1,3,5-7). The order you type is the final order.',
    download: 'Download PDF',
    fileName: 'selected-pages.pdf',
    unknown: 'Unknown error',
    file: 'PDF file',
  },
};

export function PdfSelectPagesForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !pages.trim()) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await selectPdfPages(file, pages.trim());
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : t.unknown,
      });
    }
  }

  return (
    <section className="pdf-select-pages-form">
      <h3>{t.heading}</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-select-pages-file"
          srLabel={t.file}
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setState({ phase: 'idle' });
          }}
        />
        <label htmlFor="pdf-select-pages-pages" className="sr-only">
          {t.pages}
        </label>
        <input
          id="pdf-select-pages-pages"
          type="text"
          placeholder={t.placeholder}
          value={pages}
          onChange={(event) => setPages(event.target.value)}
        />
        <button type="submit" disabled={!file || !pages.trim() || state.phase === 'loading'}>
          {state.phase === 'loading' ? t.submitting : t.submit}
        </button>
      </form>

      <p className="hint">{t.hint}</p>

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
