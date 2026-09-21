import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { imageToPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './ImageToPdfForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

export function ImageToPdfForm() {
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await imageToPdf(file);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="image-to-pdf-form">
      <h3>Imagem para PDF</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="image-to-pdf-file"
          srLabel="Imagem"
          accept="image/jpeg,image/png"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <button type="submit" disabled={!file || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Convertendo…' : 'Converter'}
        </button>
      </form>

      <p className="hint">Apenas JPEG ou PNG.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, 'imagem.pdf')}>
            Baixar PDF
          </button>
        </div>
      )}
    </section>
  );
}
