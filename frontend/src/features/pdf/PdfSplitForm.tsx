import { useState } from 'react';
import { FileDropZone } from '../../components/FileDropZone';
import { splitPdf } from '../../services/pdf';
import { downloadBlob } from '../../utils/downloadBlob';
import './PdfSplitForm.css';

type FormState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'success'; blob: Blob }
  | { phase: 'error'; message: string };

export function PdfSplitForm() {
  const [file, setFile] = useState<File | null>(null);
  const [groups, setGroups] = useState('');
  const [state, setState] = useState<FormState>({ phase: 'idle' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !groups.trim()) {
      return;
    }

    setState({ phase: 'loading' });

    try {
      const blob = await splitPdf(file, groups.trim());
      setState({ phase: 'success', blob });
    } catch (error) {
      setState({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return (
    <section className="pdf-split-form">
      <h3>Separar PDF em múltiplos arquivos</h3>

      <form onSubmit={handleSubmit}>
        <FileDropZone
          id="pdf-split-file"
          srLabel="Arquivo PDF"
          accept="application/pdf"
          disabled={state.phase === 'loading'}
          selectedLabel={file?.name}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="pdf-split-groups" className="sr-only">
          Grupos de páginas
        </label>
        <input
          id="pdf-split-groups"
          type="text"
          placeholder="ex.: 1-3;4-6;7"
          value={groups}
          onChange={(event) => setGroups(event.target.value)}
        />
        <button type="submit" disabled={!file || !groups.trim() || state.phase === 'loading'}>
          {state.phase === 'loading' ? 'Separando…' : 'Separar PDF'}
        </button>
      </form>

      <p className="hint">
        Cada grupo separado por ";" vira um PDF (ex.: "1-3;4-6;7" gera 3 arquivos). Dentro de cada grupo, use vírgula
        ou intervalo (1,3,5-7).
      </p>

      {state.phase === 'error' && <p className="error">{state.message}</p>}

      {state.phase === 'success' && (
        <div className="result">
          <button type="button" onClick={() => downloadBlob(state.blob, 'paginas-separadas.zip')}>
            Baixar .zip
          </button>
        </div>
      )}
    </section>
  );
}
