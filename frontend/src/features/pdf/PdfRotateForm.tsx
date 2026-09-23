import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { rotatePdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfRotateForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

export function PdfRotateForm() {
  const [file, setFile] = useState<File | null>(null);
  const [angle, setAngle] = useState('90');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await rotatePdf(file, angle);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-rotate-form">
      <h3>Girar páginas de PDF</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-rotate-file"
          srLabel="Arquivo PDF"
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-rotate-angle" className="sr-only">
          Ângulo de rotação
        </label>
        <select id="pdf-rotate-angle" value={angle} onChange={(event) => setAngle(event.target.value)}>
          <option value="90">Girar 90° (sentido horário)</option>
          <option value="-90">Girar 90° (sentido anti-horário)</option>
          <option value="180">Girar 180°</option>
        </select>
        <button type="submit" disabled={!file || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Girando…' : 'Girar PDF'}
        </button>
      </form>

      <p className="hint">Gira todas as páginas do PDF pelo ângulo escolhido.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, 'girado.pdf')}>
            Baixar PDF
          </button>
        </div>
      )}
    </section>
  );
}
