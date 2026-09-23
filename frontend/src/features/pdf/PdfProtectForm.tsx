import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { protectPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfProtectForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

export function PdfProtectForm() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || password.length < 4) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await protectPdf(file, password);
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-protect-form">
      <h3>Proteger PDF com senha</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-protect-file"
          srLabel="Arquivo PDF"
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-protect-password" className="sr-only">
          Senha (mínimo 4 caracteres)
        </label>
        <input
          id="pdf-protect-password"
          type="password"
          placeholder="Senha (mínimo 4 caracteres)"
          minLength={4}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit" disabled={!file || password.length < 4 || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Protegendo…' : 'Proteger PDF'}
        </button>
      </form>

      <p className="hint">Guarde bem essa senha — sem ela, o PDF não abre nem aqui, nem em nenhum outro programa.</p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, 'protegido.pdf')}>
            Baixar PDF protegido
          </button>
        </div>
      )}
    </section>
  );
}
