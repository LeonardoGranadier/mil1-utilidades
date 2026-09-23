import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { addPdfPageNumbers } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfPageNumbersForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

export function PdfPageNumbersForm() {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await addPdfPageNumbers(file);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-page-numbers-form">
      <h3>Numeração de páginas em PDF</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-page-numbers-file"
          srLabel="Arquivo PDF"
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Numerando…' : 'Numerar páginas'}
        </button>
      </form>

      <p className="hint">Adiciona o número da página (1, 2, 3…) no rodapé de cada página.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, 'numerado.pdf')}>
            Baixar PDF
          </button>
        </div>
      )}
    </section>
  );
}
