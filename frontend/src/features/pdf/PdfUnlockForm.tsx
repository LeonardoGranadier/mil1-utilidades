import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { unlockPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfUnlockForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

export function PdfUnlockForm() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !password) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await unlockPdf(file, password);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-unlock-form">
      <h3>Desbloquear PDF</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-unlock-file"
          srLabel="Arquivo PDF protegido"
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-unlock-password" className="sr-only">
          Senha atual do PDF
        </label>
        <input
          id="pdf-unlock-password"
          type="password"
          placeholder="Senha atual do PDF"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit" disabled={!file || !password || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Desbloqueando…' : 'Desbloquear PDF'}
        </button>
      </form>

      <p className="hint">Precisa saber a senha atual — isso remove a proteção, não quebra uma senha esquecida.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, 'desbloqueado.pdf')}>
            Baixar PDF sem senha
          </button>
        </div>
      )}
    </section>
  );
}
