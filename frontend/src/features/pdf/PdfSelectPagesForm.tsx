import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { selectPdfPages } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfSelectPagesForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

export function PdfSelectPagesForm() {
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
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-select-pages-form">
      <h3>Selecionar páginas de um PDF</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-select-pages-file"
          srLabel="Arquivo PDF"
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-select-pages-pages" className="sr-only">
          Páginas a selecionar
        </label>
        <input
          id="pdf-select-pages-pages"
          type="text"
          placeholder="ex.: 1,3,5-7"
          value={pages}
          onChange={(event) => setPages(event.target.value)}
        />
        <button type="submit" disabled={!file || !pages.trim() || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Gerando…' : 'Gerar PDF'}
        </button>
      </form>

      <p className="hint">Números separados por vírgula ou intervalos (1,3,5-7). A ordem digitada é a ordem final.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, 'paginas-selecionadas.pdf')}>
            Baixar PDF
          </button>
        </div>
      )}
    </section>
  );
}
