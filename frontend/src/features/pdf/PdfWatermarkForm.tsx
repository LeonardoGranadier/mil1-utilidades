import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { watermarkPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfWatermarkForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

export function PdfWatermarkForm() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !text.trim()) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await watermarkPdf(file, text.trim());
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-watermark-form">
      <h3>Marca d'água em PDF</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-watermark-file"
          srLabel="Arquivo PDF"
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-watermark-text" className="sr-only">
          Texto da marca d'água
        </label>
        <input
          id="pdf-watermark-text"
          type="text"
          placeholder="ex.: CONFIDENCIAL"
          maxLength={100}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" disabled={!file || !text.trim() || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Adicionando…' : 'Adicionar marca d\'água'}
        </button>
      </form>

      <p className="hint">O texto aparece diagonalmente, em cinza claro, em todas as páginas.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, 'com-marca-dagua.pdf')}>
            Baixar PDF
          </button>
        </div>
      )}
    </section>
  );
}
