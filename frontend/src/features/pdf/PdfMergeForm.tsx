import { useState } from 'react';
import { mergePdfs } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfMergeForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

export function PdfMergeForm() {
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
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-merge-form">
      <h2>Juntar PDFs</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="pdf-merge-files" className="sr-only">
          Arquivos PDF (pelo menos 2)
        </label>
        <input id="pdf-merge-files" type="file" accept="application/pdf" multiple onChange={handleFilesChange} />
        <button type="submit" disabled={files.length < 2 || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Juntando…' : 'Juntar PDFs'}
        </button>
      </form>

      {files.length > 0 && (
        <ol className="file-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`}>{file.name}</li>
          ))}
        </ol>
      )}

      {files.length === 1 && <p className="hint">Selecione pelo menos 2 arquivos.</p>}

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, 'mesclado.pdf')}>
            Baixar PDF mesclado
          </button>
        </div>
      )}
    </section>
  );
}
